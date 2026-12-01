import { describe, expect, it } from 'vitest';
import { isCourseStatus, isModality } from './course.value-objects.ts';

describe('course value objects', () => {
	it.each([
		['online', true],
		['in-person', true],
		['hybrid', true],
		['x', false],
	])('isModality(%s)=%s', (v, ok) => expect(isModality(v)).toBe(ok));
	it.each([
		['draft', true],
		['active', true],
		['retired', true],
		['x', false],
	])('isCourseStatus(%s)=%s', (v, ok) => expect(isCourseStatus(v)).toBe(ok));
});
