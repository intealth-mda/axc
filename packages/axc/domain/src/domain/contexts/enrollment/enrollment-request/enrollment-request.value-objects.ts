import { ValueObject } from '@cellix/domain-seedwork/value-object';

export const EnrollmentStatuses = { pending: 'pending', approved: 'approved', rejected: 'rejected', cancelled: 'cancelled' } as const;
export type EnrollmentStatus = (typeof EnrollmentStatuses)[keyof typeof EnrollmentStatuses];
export const isEnrollmentStatus = (value: string): value is EnrollmentStatus => (Object.values(EnrollmentStatuses) as string[]).includes(value);

export const AllowedTransitions: Record<EnrollmentStatus, readonly EnrollmentStatus[]> = {
	pending: ['approved', 'rejected', 'cancelled'],
	approved: ['cancelled'],
	rejected: [],
	cancelled: [],
};

export class EnrollmentValidationError extends Error {
	readonly field: string;
	constructor(field: string, message: string) {
		super(message);
		this.name = 'EnrollmentValidationError';
		this.field = field;
	}
}

export class InvalidStatusTransitionError extends Error {
	constructor(from: EnrollmentStatus, to: EnrollmentStatus) {
		super(`Cannot change status from ${from} to ${to}.`);
		this.name = 'InvalidStatusTransitionError';
	}
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class LearnerEmail extends ValueObject<{ value: string }> {
	constructor(value: string) {
		if (!EMAIL.test(value)) {
			throw new EnrollmentValidationError('learnerEmail', 'learnerEmail must be a valid email address.');
		}
		super({ value: value.toLowerCase() });
	}
	get value(): string {
		return this.props.value;
	}
}

export class Justification extends ValueObject<{ value: string }> {
	constructor(value: string) {
		const trimmed = value.trim();
		if (trimmed.length < 20 || trimmed.length > 500) {
			throw new EnrollmentValidationError('justification', 'justification must be between 20 and 500 characters.');
		}
		super({ value: trimmed });
	}
	get value(): string {
		return this.props.value;
	}
}
