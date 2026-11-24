import { describe, expect, it } from 'vitest';
import { Course } from './course.aggregate.ts';
import { InvalidCourseError } from './course.value-objects.ts';

const props = { id: 'c1', title: 'T', summary: 'S', modality: 'online', status: 'active', tags: ['ai'], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-02T00:00:00.000Z' } as const;

describe('Course', () => {
	it('builds a reference copy', () => {
		const ref = Course.getNewInstance(props).toReference();
		expect(ref).toEqual(props);
		expect(ref.tags).not.toBe(props.tags);
	});
	it('rejects an empty title', () => expect(() => Course.getNewInstance({ ...props, title: '' })).toThrow(InvalidCourseError));
});
