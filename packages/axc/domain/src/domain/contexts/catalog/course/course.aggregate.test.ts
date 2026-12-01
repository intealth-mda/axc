import { describe, expect, it } from 'vitest';
import { Course } from './course.aggregate.ts';

const props = { id: 'c1', title: 'T', summary: 'S', modality: 'online', status: 'active', tags: ['ai'], createdAt: 'x', updatedAt: 'y' } as const;

describe('Course', () => {
	it('is active only when status is active', () => {
		expect(new Course(props, undefined).isActive).toBe(true);
		expect(new Course({ ...props, status: 'draft' }, undefined).isActive).toBe(false);
	});
	it('exposes a reference', () => expect(new Course(props, undefined).toReference()).toEqual(props));
});
