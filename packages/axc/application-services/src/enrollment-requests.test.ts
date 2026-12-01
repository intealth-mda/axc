import { courseSeed, InMemoryCourseRepository, InMemoryEnrollmentRequestRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { enrollmentRequestService } from './enrollment-requests.ts';

const svc = () => enrollmentRequestService(new InMemoryCourseRepository(courseSeed), new InMemoryEnrollmentRequestRepository());
const body = { courseId: 'course-001', learnerEmail: 'a@b.org', justification: 'x'.repeat(25) };

describe('enrollmentRequestService', () => {
	it('creates, lists, changes status and maps domain errors', async () => {
		const s = svc();
		const e = await s.create(body);
		await expect(s.create(body)).rejects.toMatchObject({ code: 'DUPLICATE_ACTIVE_REQUEST' });
		expect(await s.list({ learnerEmail: 'A@B.org' })).toHaveLength(1);
		await expect(s.changeStatus(e.id, { status: 'rejected', changedBy: 'r' })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
		expect((await s.changeStatus(e.id, { status: 'approved', changedBy: 'r' })).statusHistory).toHaveLength(2);
		await expect(s.changeStatus(e.id, { status: 'pending', changedBy: 'r' })).rejects.toMatchObject({ code: 'INVALID_STATUS_TRANSITION' });
		await expect(s.changeStatus('nope', { status: 'approved', changedBy: 'r' })).rejects.toMatchObject({ code: 'ENROLLMENT_REQUEST_NOT_FOUND' });
	});
	it.each([
		[{ ...body, courseId: 'nope' }, 'COURSE_NOT_FOUND'],
		[{ ...body, courseId: 'course-004' }, 'COURSE_NOT_ACTIVE'],
		[{ ...body, learnerEmail: 'bad' }, 'INVALID_REQUEST'],
		[null, 'INVALID_REQUEST'],
	])('rejects %j with %s', async (b, code) => {
		await expect(svc().create(b)).rejects.toMatchObject({ code });
	});
});
