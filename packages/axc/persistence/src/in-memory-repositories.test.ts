import { Justification, LearnerEmail } from '@axc/domain';
import { NotFoundError } from '@cellix/domain-seedwork/repository';
import { describe, expect, it } from 'vitest';
import { courseSeed } from './course-seed.ts';
import { InMemoryCourseRepository, InMemoryEnrollmentRequestRepository } from './in-memory-repositories.ts';

describe('in-memory repositories', () => {
	it('seeds courses and gets by id', async () => {
		const repo = new InMemoryCourseRepository(courseSeed);
		expect((await repo.getAll()).length).toBeGreaterThanOrEqual(12);
		expect((await repo.getById('course-001'))?.isActive).toBe(true);
		await expect(repo.get('nope')).rejects.toThrow(NotFoundError);
	});
	it('saves enrollment requests', async () => {
		const repo = new InMemoryEnrollmentRequestRepository();
		const e = await repo.save(repo.getNewInstance('e1', 'c1', new LearnerEmail('a@b.org'), new Justification('x'.repeat(20)), 't'));
		expect(await repo.get('e1')).toBe(e);
		expect(await repo.getById('x')).toBeUndefined();
	});
});
