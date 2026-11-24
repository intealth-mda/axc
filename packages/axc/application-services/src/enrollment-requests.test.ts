import { InMemoryCourseRepository, InMemoryEnrollmentRequestRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { createEnrollmentRequestService } from './enrollment-requests.ts';

const justification = 'I need this course for upcoming secure development work.';

describe('enrollment request service', () => {
	it('creates, filters and transitions with history', async () => {
		const svc = createEnrollmentRequestService(new InMemoryCourseRepository(), new InMemoryEnrollmentRequestRepository());
		const created = await svc.create({ courseId: 'course-001', learnerEmail: 'a@b.org', justification });
		expect(created.status).toBe('pending');
		await expect(svc.create({ courseId: 'course-001', learnerEmail: 'A@b.org', justification })).rejects.toMatchObject({ code: 'DUPLICATE_ACTIVE_REQUEST' });
		const changed = await svc.changeStatus(created.id, { status: 'approved', changedBy: 'rev' });
		expect(changed.statusHistory.map((h) => h.toStatus)).toEqual(['pending', 'approved']);
		expect(await svc.list({ status: 'approved', learnerEmail: 'A@B.org' })).toHaveLength(1);
		expect(await svc.list({ courseId: 'course-002' })).toHaveLength(0);
	});
	it.each([
		[{ courseId: 'nope', learnerEmail: 'a@b.org', justification }, 'COURSE_NOT_FOUND'],
		[{ courseId: 'course-005', learnerEmail: 'a@b.org', justification }, 'COURSE_NOT_ACTIVE'],
		[{ courseId: 'course-001', learnerEmail: 'bad', justification: 'short' }, 'INVALID_REQUEST'],
		[null, 'INVALID_REQUEST'],
	])('create %o fails with %s', async (body, code) => {
		const svc = createEnrollmentRequestService(new InMemoryCourseRepository(), new InMemoryEnrollmentRequestRepository());
		await expect(svc.create(body)).rejects.toMatchObject({ code });
	});
	it('maps status errors', async () => {
		const svc = createEnrollmentRequestService(new InMemoryCourseRepository(), new InMemoryEnrollmentRequestRepository());
		const { id } = await svc.create({ courseId: 'course-001', learnerEmail: 'c@d.org', justification });
		await expect(svc.getById('x')).rejects.toMatchObject({ code: 'ENROLLMENT_REQUEST_NOT_FOUND' });
		await expect(svc.changeStatus('x', { status: 'approved', changedBy: 'r' })).rejects.toMatchObject({ code: 'ENROLLMENT_REQUEST_NOT_FOUND' });
		await expect(svc.changeStatus(id, { status: 'done', changedBy: 'r' })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
		await expect(svc.changeStatus(id, { status: 'rejected', changedBy: 'r' })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
		await svc.changeStatus(id, { status: 'cancelled', changedBy: 'r' });
		await expect(svc.changeStatus(id, { status: 'approved', changedBy: 'r' })).rejects.toMatchObject({ code: 'INVALID_STATUS_TRANSITION' });
		await expect(svc.list({ status: 'x' })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
		expect((await svc.getById(id)).statusHistory).toHaveLength(2);
	});
});
