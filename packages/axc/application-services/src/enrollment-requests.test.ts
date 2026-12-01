import { courseSeed, InMemoryCourseRepository, InMemoryEnrollmentRequestRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { createEnrollmentRequestService } from './enrollment-requests.ts';

const svc = createEnrollmentRequestService(new InMemoryCourseRepository(courseSeed), new InMemoryEnrollmentRequestRepository());
const body = { courseId: 'course-001', learnerEmail: 'u@x.org', justification: 'x'.repeat(30) };

describe('enrollment request service', () => {
	it('creates, blocks duplicates, changes status', async () => {
		const r = await svc.create(body);
		await expect(svc.create(body)).rejects.toMatchObject({ code: 'DUPLICATE_ACTIVE_REQUEST' });
		expect((await svc.changeStatus(r.id, { status: 'cancelled', changedBy: 'rev' })).statusHistory).toHaveLength(2);
		await expect(svc.changeStatus(r.id, { status: 'approved', changedBy: 'rev' })).rejects.toMatchObject({ code: 'INVALID_STATUS_TRANSITION' });
		expect(await svc.list({ learnerEmail: 'u@x.org' })).toHaveLength(1);
	});
	it.each([
		[null, 'INVALID_REQUEST'],
		[{ ...body, learnerEmail: 'bad' }, 'INVALID_REQUEST'],
		[{ ...body, courseId: 'nope' }, 'COURSE_NOT_FOUND'],
		[{ ...body, courseId: 'course-004' }, 'COURSE_NOT_ACTIVE'],
	])('create %# -> %s', async (b, code) => {
		await expect(svc.create(b)).rejects.toMatchObject({ code });
	});
	it('maps not found, bad status and missing reason', async () => {
		await expect(svc.getById('nope')).rejects.toMatchObject({ code: 'ENROLLMENT_REQUEST_NOT_FOUND' });
		await expect(svc.list({ status: 'x' })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
		const r = await svc.create({ ...body, learnerEmail: 'v@x.org' });
		await expect(svc.changeStatus(r.id, { status: 'rejected', changedBy: 'rev' })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
		await expect(svc.changeStatus(r.id, { status: 'x', changedBy: 'rev' })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
		await expect(svc.changeStatus(r.id, { status: 'approved', changedBy: 'rev', reason: 1 })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
	});
});
