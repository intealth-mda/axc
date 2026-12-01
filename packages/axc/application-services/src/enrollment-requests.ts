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
import { ServiceError } from './service-error.ts';

interface CreateEnrollmentRequestCommand {
	readonly courseId: string;
	readonly learnerEmail: string;
	readonly justification: string;
}
interface ChangeStatusCommand {
	readonly status: string;
	readonly changedBy: string;
	readonly reason: string | null;
}

const invalid = (field: string, message: string) => new ServiceError('INVALID_REQUEST', 'The request could not be completed.', [{ field, message }]);
const asRecord = (body: unknown): Record<string, unknown> => {
	if (typeof body !== 'object' || body === null || Array.isArray(body)) throw invalid('body', 'body must be a JSON object.');
	return body as Record<string, unknown>;
};
const str = (rec: Record<string, unknown>, field: string): string => {
	const v = rec[field];
	if (typeof v !== 'string' || !v.trim()) throw invalid(field, `${field} is required.`);
	return v;
};
const mapDomain = (e: unknown): never => {
	if (e instanceof EnrollmentValidationError) throw invalid(e.field, e.message);
	if (e instanceof InvalidStatusTransitionError) throw new ServiceError('INVALID_STATUS_TRANSITION', e.message);
	throw e;
};

export function createEnrollmentRequestService(courses: CourseRepository, repo: EnrollmentRequestRepository) {
	const uow = new InMemoryUnitOfWork<EnrollmentRequest, EnrollmentRequestRepository>(repo);
	const notFound = (id: string) => new ServiceError('ENROLLMENT_REQUEST_NOT_FOUND', `Enrollment request ${id} was not found.`);

	return {
		async create(body: unknown): Promise<EnrollmentRequestEntityReference> {
			const rec = asRecord(body);
			const cmd: CreateEnrollmentRequestCommand = { courseId: str(rec, 'courseId'), learnerEmail: str(rec, 'learnerEmail'), justification: str(rec, 'justification') };
			let email: LearnerEmail;
			let justification: Justification;
			try {
				email = new LearnerEmail(cmd.learnerEmail);
				justification = new Justification(cmd.justification);
			} catch (e) {
				return mapDomain(e);
			}
			const course = await courses.getById(cmd.courseId);
			if (!course) throw new ServiceError('COURSE_NOT_FOUND', `Course ${cmd.courseId} was not found.`);
			if (!course.isActive) throw new ServiceError('COURSE_NOT_ACTIVE', `Course ${cmd.courseId} is not active.`);
			let saved: EnrollmentRequest | undefined;
			await uow.withScopedTransaction(async (r) => {
				const existing = await r.find({ courseId: cmd.courseId, learnerEmail: email.value });
				if (existing.some((x) => x.isActive)) throw new ServiceError('DUPLICATE_ACTIVE_REQUEST', 'The learner already has a pending or approved request for this course.');
				saved = await r.save(r.getNewInstance(randomUUID(), cmd.courseId, email, justification, new Date().toISOString()));
			});
			if (!saved) throw new Error('save failed');
			return saved.toReference();
		},

		async getById(id: string): Promise<EnrollmentRequestEntityReference> {
			const r = await repo.getById(id);
			if (!r) throw notFound(id);
			return r.toReference();
		},

		async list(query: Record<string, string>): Promise<EnrollmentRequestEntityReference[]> {
			const { status, courseId, learnerEmail } = query;
			if (status !== undefined && !isEnrollmentStatus(status)) throw invalid('status', 'status must be one of pending, approved, rejected, cancelled.');
			return (await repo.find({ status, courseId, learnerEmail })).map((r) => r.toReference());
		},

		async changeStatus(id: string, body: unknown): Promise<EnrollmentRequestEntityReference> {
			const rec = asRecord(body);
			const reason = rec['reason'];
			if (reason !== undefined && reason !== null && typeof reason !== 'string') throw invalid('reason', 'reason must be a string.');
			const cmd: ChangeStatusCommand = { status: str(rec, 'status'), changedBy: str(rec, 'changedBy'), reason: reason ?? null };
			const status = cmd.status;
			if (!isEnrollmentStatus(status)) throw invalid('status', 'status must be one of pending, approved, rejected, cancelled.');
			let saved: EnrollmentRequest | undefined;
			await uow.withScopedTransaction(async (r) => {
				const item = await r.getById(id);
				if (!item) throw notFound(id);
				try {
					item.changeStatus(status, cmd.changedBy, cmd.reason, new Date().toISOString());
				} catch (e) {
					mapDomain(e);
				}
				saved = await r.save(item);
			});
			if (!saved) throw new Error('save failed');
			return saved.toReference();
		},
	};
}
