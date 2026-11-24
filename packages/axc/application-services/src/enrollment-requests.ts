import { randomUUID } from 'node:crypto';
import {
	type CourseRepository,
	type EnrollmentRequest,
	type EnrollmentRequestEntityReference,
	type EnrollmentRequestRepository,
	EnrollmentValidationError,
	InvalidStatusTransitionError,
	isEnrollmentStatus,
	Justification,
	LearnerEmail,
} from '@axc/domain';
import { InMemoryUnitOfWork } from '@axc/persistence';
import { type ErrorDetail, ServiceError } from './service-error.ts';

interface CreateEnrollmentRequestCommand {
	readonly courseId: string;
	readonly learnerEmail: LearnerEmail;
	readonly justification: Justification;
}

interface EnrollmentListQuery {
	status?: string | undefined;
	courseId?: string | undefined;
	learnerEmail?: string | undefined;
}

const invalid = (details: ErrorDetail[]) => new ServiceError('INVALID_REQUEST', 'The request could not be completed.', details);
const asRecord = (body: unknown): Record<string, unknown> => {
	if (typeof body !== 'object' || body === null || Array.isArray(body)) throw invalid([{ field: 'body', message: 'body must be a JSON object.' }]);
	return body as Record<string, unknown>;
};
const str = (rec: Record<string, unknown>, field: string, details: ErrorDetail[]): string => {
	const v = rec[field];
	if (typeof v === 'string' && v.trim() !== '') return v;
	details.push({ field, message: `${field} is required and must be a non-empty string.` });
	return '';
};
const tryVo = <T>(make: () => T, details: ErrorDetail[]): T | undefined => {
	try {
		return make();
	} catch (e) {
		if (e instanceof EnrollmentValidationError) {
			details.push({ field: e.field, message: e.message });
			return undefined;
		}
		throw e;
	}
};

function toCommand(body: unknown): CreateEnrollmentRequestCommand {
	const rec = asRecord(body);
	const details: ErrorDetail[] = [];
	const courseId = str(rec, 'courseId', details);
	const email = str(rec, 'learnerEmail', details);
	const text = str(rec, 'justification', details);
	const learnerEmail = email ? tryVo(() => new LearnerEmail(email), details) : undefined;
	const justification = text ? tryVo(() => new Justification(text), details) : undefined;
	if (details.length > 0 || !learnerEmail || !justification) throw invalid(details);
	return { courseId, learnerEmail, justification };
}

export function createEnrollmentRequestService(courses: CourseRepository, repo: EnrollmentRequestRepository) {
	const uow = new InMemoryUnitOfWork(repo);
	const notFound = () => new ServiceError('ENROLLMENT_REQUEST_NOT_FOUND', 'Enrollment request not found.');

	return {
		async create(body: unknown): Promise<EnrollmentRequestEntityReference> {
			const command = toCommand(body);
			const course = await courses.getById(command.courseId);
			if (!course) throw new ServiceError('COURSE_NOT_FOUND', `Course ${command.courseId} not found.`);
			if (!course.isActive) throw new ServiceError('COURSE_NOT_ACTIVE', `Course ${command.courseId} is not active.`);
			let saved: EnrollmentRequest | undefined;
			await uow.withScopedTransaction(async (r) => {
				const existing = await r.list();
				if (existing.some((e) => e.isActive && e.props.courseId === command.courseId && e.props.learnerEmail === command.learnerEmail.value)) {
					throw new ServiceError('DUPLICATE_ACTIVE_REQUEST', 'Learner already has a pending or approved request for this course.');
				}
				saved = await r.save(r.getNewInstance(randomUUID(), command, new Date().toISOString()));
			});
			return (saved as EnrollmentRequest).toReference();
		},

		async getById(id: string): Promise<EnrollmentRequestEntityReference> {
			const found = await repo.getById(id);
			if (!found) throw notFound();
			return found.toReference();
		},

		async list(query: EnrollmentListQuery): Promise<EnrollmentRequestEntityReference[]> {
			const { status, courseId, learnerEmail } = query;
			if (status !== undefined && !isEnrollmentStatus(status)) throw invalid([{ field: 'status', message: 'status must be one of pending, approved, rejected, cancelled.' }]);
			const email = learnerEmail?.toLowerCase();
			return (await repo.list()).map((e) => e.toReference()).filter((e) => (!status || e.status === status) && (!courseId || e.courseId === courseId) && (!email || e.learnerEmail === email));
		},

		async changeStatus(id: string, body: unknown): Promise<EnrollmentRequestEntityReference> {
			const rec = asRecord(body);
			const details: ErrorDetail[] = [];
			const status = str(rec, 'status', details);
			const changedBy = str(rec, 'changedBy', details);
			const { reason } = rec;
			if (status && !isEnrollmentStatus(status)) details.push({ field: 'status', message: 'status must be one of pending, approved, rejected, cancelled.' });
			if (reason !== undefined && reason !== null && typeof reason !== 'string') details.push({ field: 'reason', message: 'reason must be a string.' });
			if (details.length > 0 || !isEnrollmentStatus(status)) throw invalid(details);
			let saved: EnrollmentRequest | undefined;
			await uow.withScopedTransaction(async (r) => {
				const found = await r.getById(id);
				if (!found) throw notFound();
				try {
					found.changeStatus(status, changedBy, typeof reason === 'string' ? reason : null, new Date().toISOString());
				} catch (e) {
					if (e instanceof InvalidStatusTransitionError) throw new ServiceError('INVALID_STATUS_TRANSITION', e.message);
					if (e instanceof EnrollmentValidationError) throw invalid([{ field: e.field, message: e.message }]);
					throw e;
				}
				saved = await r.save(found);
			});
			return (saved as EnrollmentRequest).toReference();
		},
	};
}
