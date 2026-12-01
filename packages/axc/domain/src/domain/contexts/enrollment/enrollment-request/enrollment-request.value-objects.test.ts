import { describe, expect, it } from 'vitest';
import { canTransition, InvalidEnrollmentValueError, isEnrollmentStatus, Justification, LearnerEmail } from './enrollment-request.value-objects.ts';

describe('enrollment value objects', () => {
	it('validates email', () => {
		expect(new LearnerEmail('A@b.org').value).toBe('a@b.org');
		expect(() => new LearnerEmail('bad')).toThrow(InvalidEnrollmentValueError);
	});
	it.each([
		['x'.repeat(19), false],
		['x'.repeat(20), true],
		['x'.repeat(500), true],
		['x'.repeat(501), false],
	])('justification %#', (v, ok) => {
		if (ok) expect(new Justification(v).value).toBe(v);
		else expect(() => new Justification(v)).toThrow(InvalidEnrollmentValueError);
	});
	it.each([
		['pending', 'approved', true],
		['pending', 'rejected', true],
		['pending', 'cancelled', true],
		['approved', 'cancelled', true],
		['approved', 'rejected', false],
		['rejected', 'pending', false],
		['cancelled', 'approved', false],
	] as const)('%s -> %s = %s', (f, t, ok) => expect(canTransition(f, t)).toBe(ok));
	it('guards status', () => expect([isEnrollmentStatus('pending'), isEnrollmentStatus('x')]).toEqual([true, false]));
});
