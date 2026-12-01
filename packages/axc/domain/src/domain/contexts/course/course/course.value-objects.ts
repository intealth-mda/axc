import { ValueObject } from '@cellix/domain-seedwork/value-object';

export const CourseModalities = { Online: 'online', InPerson: 'in-person', Hybrid: 'hybrid' } as const;
export type CourseModalityValue = (typeof CourseModalities)[keyof typeof CourseModalities];
export const CourseStatuses = { Draft: 'draft', Active: 'active', Retired: 'retired' } as const;
export type CourseStatusValue = (typeof CourseStatuses)[keyof typeof CourseStatuses];

export const isCourseModality = (v: string): v is CourseModalityValue => (Object.values(CourseModalities) as string[]).includes(v);
export const isCourseStatus = (v: string): v is CourseStatusValue => (Object.values(CourseStatuses) as string[]).includes(v);

export class InvalidCourseValueError extends Error {}

export class CourseTitle extends ValueObject<{ value: string }> {
	constructor(value: string) {
		const v = value.trim();
		if (v.length === 0) throw new InvalidCourseValueError('title must not be empty');
		super({ value: v });
	}
	get value(): string {
		return this.props.value;
	}
}
