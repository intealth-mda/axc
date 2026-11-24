import { describe, expect, it } from 'vitest';
import { EnrollmentValidationError, isEnrollmentStatus, Justification, LearnerEmail } from './enrollment-request.value-objects.ts';

describe('enrollment value objects', () => {
	it('accepts valid email and justification', () => {
		expect(new LearnerEmail('A@Example.org').value).toBe('a@example.org');
		expect(new Justification('x'.repeat(20)).value).toHaveLength(20);
		expect(new Justification('x'.repeat(500)).value).toHaveLength(500);
	});
	it.each(['nope', 'a@b', 'a b@c.d', ''])('rejects email %s', (v) => {
		expect(() => new LearnerEmail(v)).toThrow(EnrollmentValidationError);
	});
	it.each([19, 501])('rejects justification of %i chars', (n) => {
		expect(() => new Justification('x'.repeat(n))).toThrow(EnrollmentValidationError);
	});
	it('narrows status', () => {
		expect(isEnrollmentStatus('approved')).toBe(true);
		expect(isEnrollmentStatus('done')).toBe(false);
	});
});
