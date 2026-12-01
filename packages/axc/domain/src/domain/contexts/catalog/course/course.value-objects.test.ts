import { describe, expect, it } from 'vitest';
import { isCourseModality, isCourseStatus } from './course.value-objects.ts';

describe('course value objects', () => {
	it.each([
		['online', true],
		['in-person', true],
		['hybrid', true],
		['remote', false],
	])('modality %s -> %s', (v, ok) => expect(isCourseModality(v)).toBe(ok));
	it.each([
		['draft', true],
		['active', true],
		['retired', true],
		['open', false],
	])('status %s -> %s', (v, ok) => expect(isCourseStatus(v)).toBe(ok));
});
