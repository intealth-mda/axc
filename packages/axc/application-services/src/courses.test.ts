import { InMemoryCourseRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { createCourseService } from './courses.ts';
import { ServiceError } from './service-error.ts';

describe('course search', () => {
	const svc = createCourseService(new InMemoryCourseRepository());
	it('defaults pagination', async () => {
		const r = await svc.search({});
		expect(r).toMatchObject({ page: 1, pageSize: 10 });
		expect(r.items).toHaveLength(10);
	});
	it.each([{ pageSize: '51' }, { page: '0' }, { sort: 'x' }, { modality: 'x' }, { status: 'x' }])('rejects %o', async (q) => {
		await expect(svc.search(q)).rejects.toBeInstanceOf(ServiceError);
	});
});
