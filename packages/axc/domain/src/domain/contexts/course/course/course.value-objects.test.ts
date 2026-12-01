import { describe, expect, it } from 'vitest';
import { CourseTitle, isCourseModality, isCourseStatus } from './course.value-objects.ts';

describe('course value objects', () => {
	it.each([
		['online', true],
		['in-person', true],
		['hybrid', true],
		['x', false],
	])('modality %s', (v, ok) => expect(isCourseModality(v)).toBe(ok));
	it.each([
		['draft', true],
		['active', true],
		['retired', true],
		['x', false],
	])('status %s', (v, ok) => expect(isCourseStatus(v)).toBe(ok));
	it('title', () => expect(new CourseTitle(' a ').value).toBe('a'));
});
