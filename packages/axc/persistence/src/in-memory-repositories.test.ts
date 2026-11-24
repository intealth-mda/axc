import { Justification, LearnerEmail } from '@axc/domain';
import { NotFoundError } from '@cellix/domain-seedwork/repository';
import { describe, expect, it } from 'vitest';
import { InMemoryCourseRepository, InMemoryEnrollmentRequestRepository } from './in-memory-repositories.ts';

describe('in-memory repositories', () => {
	it('seeds 12+ courses of mixed modality and status', async () => {
		const courses = await new InMemoryCourseRepository().list();
		expect(courses.length).toBeGreaterThanOrEqual(12);
		expect(new Set(courses.map((c) => c.props.modality)).size).toBe(3);
		expect(new Set(courses.map((c) => c.props.status)).size).toBe(3);
	});
	it('saves, gets and lists enrollment requests', async () => {
		const repo = new InMemoryEnrollmentRequestRepository();
		const r = repo.getNewInstance('e1', { courseId: 'c', learnerEmail: new LearnerEmail('a@b.org'), justification: new Justification('x'.repeat(20)) }, 't');
		await repo.save(r);
		expect(await repo.get('e1')).toBe(r);
		expect(await repo.list()).toHaveLength(1);
		expect(await repo.getById('nope')).toBeUndefined();
		await expect(repo.get('nope')).rejects.toThrow(NotFoundError);
	});
});
