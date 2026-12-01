import { describe, expect, it } from 'vitest';
import { CourseTitle, InvalidCourseError, isModality, isStatus } from './course.value-objects.ts';

describe('course value objects', () => {
	it('guards enums', () => {
		expect(isModality('hybrid')).toBe(true);
		expect(isModality('remote')).toBe(false);
		expect(isStatus('retired')).toBe(true);
		expect(isStatus('x')).toBe(false);
	});
	it('rejects empty title', () => {
		expect(() => new CourseTitle(' ')).toThrow(InvalidCourseError);
		expect(new CourseTitle('A').value).toBe('A');
	});
});
