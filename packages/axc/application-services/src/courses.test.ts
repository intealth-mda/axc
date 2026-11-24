import { InMemoryCourseRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { createCourseService } from './courses.ts';
import { ServiceError } from './service-error.ts';

const svc = createCourseService(new InMemoryCourseRepository());

describe('course search', () => {
	it('filters, sorts and pages', async () => {
		const result = await svc.search({ q: 'SECURITY', status: 'active', pageSize: '2', sort: 'createdAt' });
		expect(result.items).toHaveLength(2);
		expect(result.totalPages).toBe(Math.ceil(result.totalItems / 2));
		expect(result.items[0]?.createdAt.localeCompare(result.items[1]?.createdAt ?? '')).toBeLessThan(0);
	});
	it.each([{ modality: 'x' }, { status: 'x' }, { page: '0' }, { pageSize: '51' }, { sort: 'id' }])('rejects %o', async (q) => {
		await expect(svc.search(q)).rejects.toBeInstanceOf(ServiceError);
	});
});
