import { AggregateRoot } from '@cellix/domain-seedwork/aggregate-root';
import type { DomainEntityProps } from '@cellix/domain-seedwork/domain-entity';
import { canTransition, type EnrollmentStatus, InvalidEnrollmentValueError, InvalidStatusTransitionError, type Justification, type LearnerEmail } from './enrollment-request.value-objects.ts';

export interface StatusHistoryEntry {
	readonly fromStatus: EnrollmentStatus | null;
	readonly toStatus: EnrollmentStatus;
	readonly changedAt: string;
	readonly changedBy: string;
	readonly reason: string | null;
}

export interface EnrollmentRequestProps extends DomainEntityProps {
	readonly courseId: string;
	readonly learnerEmail: string;
	readonly justification: string;
	status: EnrollmentStatus;
	readonly createdAt: string;
	updatedAt: string;
	readonly statusHistory: StatusHistoryEntry[];
}

export type EnrollmentRequestEntityReference = Readonly<EnrollmentRequestProps>;

export class EnrollmentRequest extends AggregateRoot<EnrollmentRequestProps, undefined> {
	static getNewInstance(id: string, courseId: string, learnerEmail: LearnerEmail, justification: Justification, now: string): EnrollmentRequest {
		return new EnrollmentRequest(
			{
				id,
				courseId,
				learnerEmail: learnerEmail.value,
				justification: justification.value,
				status: 'pending',
				createdAt: now,
				updatedAt: now,
				statusHistory: [{ fromStatus: null, toStatus: 'pending', changedAt: now, changedBy: 'system', reason: null }],
			},
			undefined,
		);
	}

	get isActive(): boolean {
		return this.props.status === 'pending' || this.props.status === 'approved';
	}

	changeStatus(to: EnrollmentStatus, changedBy: string, reason: string | null, now: string): void {
		if (!canTransition(this.props.status, to)) throw new InvalidStatusTransitionError(`Cannot change status from ${this.props.status} to ${to}.`);
		if (to === 'rejected' && !reason?.trim()) throw new InvalidEnrollmentValueError('reason', 'reason is required when rejecting.');
		this.props.statusHistory.push({ fromStatus: this.props.status, toStatus: to, changedAt: now, changedBy, reason });
		this.props.status = to;
		this.props.updatedAt = now;
	}

	toReference(): EnrollmentRequestEntityReference {
		return { ...this.props, statusHistory: [...this.props.statusHistory] };
	}
}
