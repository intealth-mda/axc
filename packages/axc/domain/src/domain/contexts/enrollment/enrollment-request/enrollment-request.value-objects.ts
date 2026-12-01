import { ValueObject } from '@cellix/domain-seedwork/value-object';

export const EnrollmentStatuses = { pending: 'pending', approved: 'approved', rejected: 'rejected', cancelled: 'cancelled' } as const;
export type EnrollmentStatus = (typeof EnrollmentStatuses)[keyof typeof EnrollmentStatuses];
export const isEnrollmentStatus = (v: string): v is EnrollmentStatus => (Object.values(EnrollmentStatuses) as string[]).includes(v);

const transitions: Record<EnrollmentStatus, readonly EnrollmentStatus[]> = {
	pending: ['approved', 'rejected', 'cancelled'],
	approved: ['cancelled'],
	rejected: [],
	cancelled: [],
};
export const canTransition = (from: EnrollmentStatus, to: EnrollmentStatus): boolean => transitions[from].includes(to);

export class InvalidEnrollmentValueError extends Error {
	readonly field: string;
	constructor(field: string, message: string) {
		super(message);
		this.field = field;
	}
}

export class InvalidStatusTransitionError extends Error {}

export class LearnerEmail extends ValueObject<{ value: string }> {
	constructor(value: string) {
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new InvalidEnrollmentValueError('learnerEmail', 'learnerEmail must be a valid email address.');
		super({ value: value.toLowerCase() });
	}
	get value(): string {
		return this.props.value;
	}
}

export class Justification extends ValueObject<{ value: string }> {
	constructor(value: string) {
		const len = value.trim().length;
		if (len < 20 || len > 500) throw new InvalidEnrollmentValueError('justification', 'justification must be between 20 and 500 characters.');
		super({ value });
	}
	get value(): string {
		return this.props.value;
	}
}
