import { InMemoryCourseRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { buildCourseService } from './courses.ts';
import { ServiceError } from './service-error.ts';

describe('course search', () => {
	const svc = buildCourseService(new InMemoryCourseRepository());
	it('defaults page/pageSize/sort', async () => {
		const r = await svc.search({});
		expect([r.page, r.pageSize, r.items.length, r.totalItems]).toEqual([1, 10, 10, 12]);
		expect(r.items.map((c) => c.title)).toEqual([...r.items.map((c) => c.title)].sort());
	});
	it('reports every invalid field', async () => {
		const e = await svc.search({ modality: 'x', status: 'x', page: '0', pageSize: '51', sort: 'x' }).catch((err: unknown) => err);
		expect(e).toBeInstanceOf(ServiceError);
		expect((e as ServiceError).details.map((d) => d.field)).toEqual(['modality', 'status', 'page', 'pageSize', 'sort']);
	});
});
