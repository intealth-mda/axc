import { courseSeed, InMemoryCourseRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { courseService } from './courses.ts';

const svc = courseService(new InMemoryCourseRepository(courseSeed));

describe('courseService.search', () => {
	it('defaults page 1 size 10 sorted by title', async () => {
		const r = await svc.search({});
		expect([r.page, r.pageSize, r.items.length, r.totalItems]).toEqual([1, 10, 10, 12]);
		expect(r.items[0]?.title).toBe('Accessible Web Design');
	});
	it('rejects invalid params with field details', async () => {
		await expect(svc.search({ pageSize: '51', sort: 'x' })).rejects.toMatchObject({ code: 'INVALID_QUERY_PARAMETER', details: [{ field: 'pageSize' }, { field: 'sort' }] });
	});
});
