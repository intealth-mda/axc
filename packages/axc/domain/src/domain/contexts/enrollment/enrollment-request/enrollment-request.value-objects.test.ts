import { describe, expect, it } from 'vitest';
import { canTransition, isEnrollmentStatus, Justification, LearnerEmail } from './enrollment-request.value-objects.ts';

describe('enrollment value objects', () => {
	it('accepts a valid email and rejects a bad one', () => {
		expect(new LearnerEmail('a@b.org').value).toBe('a@b.org');
		expect(() => new LearnerEmail('nope')).toThrow('learnerEmail');
	});
	it.each([
		['x'.repeat(19), false],
		['x'.repeat(20), true],
		['x'.repeat(500), true],
		['x'.repeat(501), false],
	])('justification length %#', (v, ok) => {
		if (ok) expect(new Justification(v).value).toBe(v);
		else expect(() => new Justification(v)).toThrow('justification');
	});
	it.each([
		['pending', 'approved', true],
		['pending', 'rejected', true],
		['pending', 'cancelled', true],
		['approved', 'cancelled', true],
		['approved', 'rejected', false],
		['rejected', 'approved', false],
		['cancelled', 'pending', false],
	] as const)('%s -> %s is %s', (f, t, ok) => expect(canTransition(f, t)).toBe(ok));
	it('guards status strings', () => {
		expect(isEnrollmentStatus('pending')).toBe(true);
		expect(isEnrollmentStatus('done')).toBe(false);
	});
});
