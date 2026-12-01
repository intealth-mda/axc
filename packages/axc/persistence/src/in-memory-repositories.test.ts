import { Justification, LearnerEmail } from '@axc/domain';
import { describe, expect, it } from 'vitest';
import { courseSeed } from './course-seed.ts';
import { InMemoryCourseRepository, InMemoryEnrollmentRequestRepository } from './in-memory-repositories.ts';

describe('in-memory repositories', () => {
	it('seeds courses and gets by id', async () => {
		const repo = new InMemoryCourseRepository(courseSeed);
		expect((await repo.findAll()).length).toBeGreaterThanOrEqual(12);
		expect(await repo.getById('missing')).toBeUndefined();
		await expect(repo.get('missing')).rejects.toThrow('not found');
	});
	it('saves and filters enrollment requests', async () => {
		const repo = new InMemoryEnrollmentRequestRepository();
		await repo.save(repo.getNewInstance('e1', 'c1', new LearnerEmail('A@b.org'), new Justification('x'.repeat(20)), 't'));
		expect((await repo.find({ learnerEmail: 'a@b.org', status: 'pending', courseId: 'c1' })).length).toBe(1);
		expect((await repo.find({ courseId: 'c2' })).length).toBe(0);
		expect((await repo.get('e1')).id).toBe('e1');
	});
});
