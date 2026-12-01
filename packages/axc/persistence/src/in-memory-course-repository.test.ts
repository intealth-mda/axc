import { describe, expect, it } from 'vitest';
import { InMemoryCourseRepository } from './in-memory-course-repository.ts';

describe('InMemoryCourseRepository', () => {
	it('seeds 12+ mixed courses and saves', async () => {
		const repo = new InMemoryCourseRepository();
		const all = await repo.getAll();
		expect(all.length).toBeGreaterThanOrEqual(12);
		expect(new Set(all.map((c) => c.props.modality)).size).toBe(3);
		expect(new Set(all.map((c) => c.props.status)).size).toBe(3);
		const n = await repo.getNewInstance('x', { title: 't', summary: 's', modality: 'online', status: 'draft', tags: [] }, 'now');
		await repo.save(n);
		expect((await repo.getById('x')).id).toBe('x');
		await expect(repo.get('nope')).rejects.toThrow();
	});
});
