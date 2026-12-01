import { describe, expect, it } from 'vitest';
import { EnrollmentRequest } from './enrollment-request.aggregate.ts';
import { InvalidEnrollmentValueError, InvalidStatusTransitionError, Justification, LearnerEmail } from './enrollment-request.value-objects.ts';

const make = () => EnrollmentRequest.getNewInstance('e1', 'c1', new LearnerEmail('a@b.org'), new Justification('x'.repeat(25)), 't0');

describe('EnrollmentRequest', () => {
	it('starts pending with a creation history entry', () => {
		const e = make().toReference();
		expect(e.status).toBe('pending');
		expect(e.statusHistory).toEqual([{ fromStatus: null, toStatus: 'pending', changedAt: 't0', changedBy: 'system', reason: null }]);
	});
	it('appends history on change and rejects invalid transitions', () => {
		const e = make();
		e.changeStatus('approved', 'r', null, 't1');
		expect(e.isActive).toBe(true);
		e.changeStatus('cancelled', 'r', null, 't2');
		expect(e.toReference().statusHistory.map((h) => h.toStatus)).toEqual(['pending', 'approved', 'cancelled']);
		expect(e.isActive).toBe(false);
		expect(() => e.changeStatus('approved', 'r', null, 't3')).toThrow(InvalidStatusTransitionError);
	});
	it('requires reason for rejection', () => {
		expect(() => make().changeStatus('rejected', 'r', ' ', 't1')).toThrow(InvalidEnrollmentValueError);
	});
});
