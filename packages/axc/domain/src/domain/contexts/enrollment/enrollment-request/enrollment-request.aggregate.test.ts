import { describe, expect, it } from 'vitest';
import { EnrollmentRequest } from './enrollment-request.aggregate.ts';
import { Justification, LearnerEmail } from './enrollment-request.value-objects.ts';

const make = () => EnrollmentRequest.create('e1', 'c1', new LearnerEmail('a@b.org'), new Justification('x'.repeat(25)), 't0');

describe('EnrollmentRequest', () => {
	it('starts pending with one history entry', () => {
		const r = make().toReference();
		expect(r.status).toBe('pending');
		expect(r.statusHistory).toEqual([{ fromStatus: null, toStatus: 'pending', changedAt: 't0', changedBy: 'system', reason: null }]);
	});
	it('appends history on each change', () => {
		const r = make();
		r.changeStatus('approved', 'rev', null, 't1');
		r.changeStatus('cancelled', 'rev', 'gone', 't2');
		expect(r.toReference().statusHistory.map((h) => `${h.fromStatus}>${h.toStatus}`)).toEqual(['null>pending', 'pending>approved', 'approved>cancelled']);
		expect(r.isActive).toBe(false);
	});
	it('rejects invalid transitions and reasonless rejection', () => {
		const r = make();
		expect(() => r.changeStatus('rejected', 'rev', ' ', 't1')).toThrow('reason');
		r.changeStatus('rejected', 'rev', 'no', 't1');
		expect(() => r.changeStatus('approved', 'rev', null, 't2')).toThrow('Cannot change');
	});
});
