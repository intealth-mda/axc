import { describe, expect, it } from 'vitest';
import { CourseTitle, InvalidCourseError, isCourseStatus, isModality } from './course.value-objects.ts';

describe('course value objects', () => {
	it.each([
		['online', true],
		['in-person', true],
		['hybrid', true],
		['remote', false],
	])('isModality(%s) is %s', (v, ok) => expect(isModality(v)).toBe(ok));
	it.each([
		['draft', true],
		['active', true],
		['retired', true],
		['ACTIVE', false],
	])('isCourseStatus(%s) is %s', (v, ok) => expect(isCourseStatus(v)).toBe(ok));
	it('rejects an empty title', () => {
		expect(() => new CourseTitle(' ')).toThrow(InvalidCourseError);
		expect(new CourseTitle('A').value).toBe('A');
	});
});
