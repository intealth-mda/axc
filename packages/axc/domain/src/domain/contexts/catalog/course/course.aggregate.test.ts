import { describe, expect, it } from 'vitest';
import { Course } from './course.aggregate.ts';

describe('Course', () => {
	it('creates with timestamps', () => {
		const c = Course.create('c1', { title: 'T', summary: 'S', modality: 'online', status: 'draft', tags: ['ai'] }, '2026-01-01T00:00:00.000Z');
		expect(c.toReference()).toMatchObject({ id: 'c1', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' });
	});
	it('rejects empty title', () => {
		expect(() => Course.create('c1', { title: '', summary: 'S', modality: 'online', status: 'draft', tags: [] }, 'n')).toThrow();
	});
});
