import { courseSeed, InMemoryCourseRepository } from '@axc/persistence';
import { describe, expect, it } from 'vitest';
import { buildCourseService } from './courses.ts';
import { ServiceError } from './service-error.ts';

const svc = buildCourseService(new InMemoryCourseRepository(courseSeed));

describe('course search', () => {
	it('applies defaults', async () => {
		const r = await svc.search({});
		expect([r.page, r.pageSize, r.items.length, r.totalItems]).toEqual([1, 10, 10, courseSeed.length]);
	});
	it('collects every invalid field', async () => {
		const err = await svc.search({ modality: 'x', status: 'x', page: '0', pageSize: '51', sort: 'x' }).catch((e: unknown) => e);
		expect(err).toBeInstanceOf(ServiceError);
		expect((err as ServiceError).details.map((d) => d.field)).toEqual(['modality', 'status', 'page', 'pageSize', 'sort']);
	});
});
