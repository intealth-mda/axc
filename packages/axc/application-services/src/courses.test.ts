import { courseSeed, InMemoryCourseRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { createCourseService } from './courses.ts';

const svc = createCourseService(new InMemoryCourseRepository(courseSeed));

describe('course search', () => {
	it('filters, sorts and pages', async () => {
		const r = await svc.search({ q: 'SECURITY', status: 'active', pageSize: '1', sort: 'createdAt' });
		expect(r.items.map((c) => c.id)).toEqual(['course-001']);
		expect(r.totalPages).toBe(r.totalItems);
	});
	it.each([{ modality: 'x' }, { status: 'x' }, { page: '0' }, { pageSize: '51' }, { sort: 'id' }])('rejects %o', async (q) => {
		await expect(svc.search(q)).rejects.toMatchObject({ code: 'INVALID_QUERY_PARAMETER' });
	});
});
