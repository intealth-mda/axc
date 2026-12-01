import { describe, expect, it } from 'vitest';
import { Course } from './course.aggregate.ts';

describe('Course', () => {
	it('creates with timestamps and trimmed title', () => {
		const c = Course.getNewInstance('c1', { title: ' T ', summary: 's', modality: 'online', status: 'draft', tags: ['a'] }, '2026-01-01T00:00:00.000Z');
		expect(c.toReference()).toMatchObject({ id: 'c1', title: 'T', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' });
	});
	it('rejects empty title', () => {
		expect(() => Course.getNewInstance('c1', { title: ' ', summary: 's', modality: 'online', status: 'draft', tags: [] }, 'x')).toThrow();
	});
});
