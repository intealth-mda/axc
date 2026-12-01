import { describe, expect, it } from 'vitest';
import { InMemoryCourseRepository } from './in-memory-course-repository.ts';

describe('InMemoryCourseRepository', () => {
	it('seeds 12+ courses and saves new ones', async () => {
		const repo = new InMemoryCourseRepository();
		expect((await repo.findAll()).length).toBeGreaterThanOrEqual(12);
		const c = repo.getNewInstance('x', { title: 'X', summary: 's', modality: 'online', status: 'draft', tags: [] }, 'now');
		await repo.save(c);
		expect((await repo.getById('x')).id).toBe('x');
		await expect(repo.get('missing')).rejects.toThrow();
	});
});
