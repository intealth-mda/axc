import { ValueObject } from '@cellix/domain-seedwork/value-object';

export const Modality = { Online: 'online', InPerson: 'in-person', Hybrid: 'hybrid' } as const;
export type ModalityValue = (typeof Modality)[keyof typeof Modality];
export const CourseStatus = { Draft: 'draft', Active: 'active', Retired: 'retired' } as const;
export type CourseStatusValue = (typeof CourseStatus)[keyof typeof CourseStatus];

export const isModality = (v: string): v is ModalityValue => (Object.values(Modality) as string[]).includes(v);
export const isCourseStatus = (v: string): v is CourseStatusValue => (Object.values(CourseStatus) as string[]).includes(v);

export class InvalidCourseError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'InvalidCourseError';
	}
}

export class CourseTitle extends ValueObject<{ value: string }> {
	constructor(value: string) {
		if (value.trim() === '') throw new InvalidCourseError('title must not be empty');
		super({ value });
	}
	get value(): string {
		return this.props.value;
	}
}
