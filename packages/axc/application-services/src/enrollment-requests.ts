import { randomUUID } from 'node:crypto';
import {
	type CourseRepository,
	type EnrollmentRequest,
	type EnrollmentRequestEntityReference,
	type EnrollmentRequestRepository,
	InvalidEnrollmentValueError,
	InvalidStatusTransitionError,
	isEnrollmentStatus,
	Justification,
	LearnerEmail,
} from '@axc/domain';
import { InMemoryUnitOfWork } from '@axc/persistence';
import { invalidRequest, ServiceError } from './service-error.ts';

export interface EnrollmentListQuery {
	status?: string | undefined;
	courseId?: string | undefined;
	learnerEmail?: string | undefined;
}

interface CreateEnrollmentCommand {
	readonly courseId: string;
	readonly learnerEmail: string;
	readonly justification: string;
}

interface ChangeStatusCommand {
	readonly status: string;
	readonly changedBy: string;
	readonly reason: string | null;
}

const field = (body: unknown, name: string, optional = false): string | null => {
	const v = typeof body === 'object' && body !== null ? (body as Record<string, unknown>)[name] : undefined;
	if (typeof v === 'string') return v;
	if (optional && (v === undefined || v === null)) return null;
	throw invalidRequest([{ field: name, message: `${name} must be a string.` }]);
};

const mapDomain = (e: unknown): never => {
	if (e instanceof InvalidEnrollmentValueError) throw invalidRequest([{ field: e.field, message: e.message }]);
	if (e instanceof InvalidStatusTransitionError) throw new ServiceError('INVALID_STATUS_TRANSITION', e.message);
	throw e;
};

export const enrollmentRequestService = (courses: CourseRepository, repo: EnrollmentRequestRepository) => {
	const uow = new InMemoryUnitOfWork<EnrollmentRequest, EnrollmentRequestRepository>(repo);
	return {
		async create(body: unknown): Promise<EnrollmentRequestEntityReference> {
			const cmd: CreateEnrollmentCommand = { courseId: field(body, 'courseId') ?? '', learnerEmail: field(body, 'learnerEmail') ?? '', justification: field(body, 'justification') ?? '' };
			let email: LearnerEmail;
			let justification: Justification;
			try {
				email = new LearnerEmail(cmd.learnerEmail);
				justification = new Justification(cmd.justification);
			} catch (e) {
				return mapDomain(e);
			}
			const course = await courses.getById(cmd.courseId);
			if (!course) throw new ServiceError('COURSE_NOT_FOUND', 'Course not found.', [{ field: 'courseId', message: `No course ${cmd.courseId}.` }]);
			if (!course.isActive) throw new ServiceError('COURSE_NOT_ACTIVE', 'Course is not active.', [{ field: 'courseId', message: `Course ${cmd.courseId} is ${course.props.status}.` }]);
			let created: EnrollmentRequest | undefined;
			await uow.withScopedTransaction(async (r) => {
				const dup = (await r.getAll()).some((x) => x.isActive && x.props.courseId === cmd.courseId && x.props.learnerEmail === email.value);
				if (dup) throw new ServiceError('DUPLICATE_ACTIVE_REQUEST', 'Learner already has a pending or approved request for this course.');
				created = await r.save(r.getNewInstance(randomUUID(), cmd.courseId, email, justification, new Date().toISOString()));
			});
			if (!created) throw new Error('create failed');
			return created.toReference();
		},
		async getById(id: string): Promise<EnrollmentRequestEntityReference> {
			const e = await repo.getById(id);
			if (!e) throw new ServiceError('ENROLLMENT_REQUEST_NOT_FOUND', 'Enrollment request not found.');
			return e.toReference();
		},
		async list(query: EnrollmentListQuery): Promise<EnrollmentRequestEntityReference[]> {
			const { status, courseId, learnerEmail } = query;
			if (status !== undefined && !isEnrollmentStatus(status)) throw invalidRequest([{ field: 'status', message: 'status must be one of pending, approved, rejected, cancelled.' }]);
			return (await repo.getAll()).map((e) => e.toReference()).filter((e) => (!status || e.status === status) && (!courseId || e.courseId === courseId) && (!learnerEmail || e.learnerEmail === learnerEmail.toLowerCase()));
		},
		async changeStatus(id: string, body: unknown): Promise<EnrollmentRequestEntityReference> {
			const cmd: ChangeStatusCommand = { status: field(body, 'status') ?? '', changedBy: field(body, 'changedBy') ?? '', reason: field(body, 'reason', true) };
			const { status } = cmd;
			if (!isEnrollmentStatus(status)) throw invalidRequest([{ field: 'status', message: 'status must be one of pending, approved, rejected, cancelled.' }]);
			if (!cmd.changedBy.trim()) throw invalidRequest([{ field: 'changedBy', message: 'changedBy must not be empty.' }]);
			let saved: EnrollmentRequest | undefined;
			try {
				await uow.withScopedTransaction(async (r) => {
					const e = await r.getById(id);
					if (!e) throw new ServiceError('ENROLLMENT_REQUEST_NOT_FOUND', 'Enrollment request not found.');
					e.changeStatus(status, cmd.changedBy, cmd.reason, new Date().toISOString());
					saved = await r.save(e);
				});
			} catch (e) {
				return mapDomain(e);
			}
			if (!saved) throw new Error('save failed');
			return saved.toReference();
		},
	};
};
