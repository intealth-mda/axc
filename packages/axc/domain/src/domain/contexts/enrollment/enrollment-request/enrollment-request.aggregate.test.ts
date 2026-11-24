import { describe, expect, it } from 'vitest';
import { EnrollmentRequest } from './enrollment-request.aggregate.ts';
import { EnrollmentValidationError, InvalidStatusTransitionError, Justification, LearnerEmail } from './enrollment-request.value-objects.ts';

const make = () => EnrollmentRequest.getNewInstance('e1', { courseId: 'c1', learnerEmail: new LearnerEmail('a@b.org'), justification: new Justification('x'.repeat(25)) }, 't0');

describe('EnrollmentRequest', () => {
	it('starts pending with a creation history entry', () => {
		const r = make();
		expect(r.props.status).toBe('pending');
		expect(r.isActive).toBe(true);
		expect(r.toReference().statusHistory).toEqual([{ fromStatus: null, toStatus: 'pending', changedAt: 't0', changedBy: 'system', reason: null }]);
	});
	it.each([
		['approved', null],
		['rejected', 'no prereq'],
		['cancelled', null],
	] as const)('pending -> %s appends history', (to, reason) => {
		const r = make();
		r.changeStatus(to, 'rev', reason, 't1');
		expect(r.props.status).toBe(to);
		expect(r.props.updatedAt).toBe('t1');
		expect(r.props.statusHistory.at(-1)).toEqual({ fromStatus: 'pending', toStatus: to, changedAt: 't1', changedBy: 'rev', reason });
	});
	it('approved -> cancelled is allowed, cancelled -> approved is not', () => {
		const r = make();
		r.changeStatus('approved', 'rev', null, 't1');
		r.changeStatus('cancelled', 'rev', null, 't2');
		expect(r.props.statusHistory).toHaveLength(3);
		expect(r.isActive).toBe(false);
		expect(() => r.changeStatus('approved', 'rev', null, 't3')).toThrow(InvalidStatusTransitionError);
	});
	it.each([null, '  '])('rejection without reason (%s) fails', (reason) => {
		expect(() => make().changeStatus('rejected', 'rev', reason, 't1')).toThrow(EnrollmentValidationError);
	});
});
