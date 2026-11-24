import { describe, expect, it } from 'vitest';
import { courseSeed } from './course-seed.ts';
import { InMemoryCourseRepository } from './in-memory-course-repository.ts';

describe('InMemoryCourseRepository', () => {
	it('loads the seed and saves', async () => {
		const repo = new InMemoryCourseRepository(courseSeed);
		expect((await repo.getAll()).length).toBeGreaterThanOrEqual(12);
		const c = repo.getNewInstance({ ...(await repo.get('course-001')).props, id: 'x' });
		await repo.save(c);
		expect((await repo.get('x')).id).toBe('x');
		await expect(repo.getById('nope')).rejects.toThrow();
	});
});
