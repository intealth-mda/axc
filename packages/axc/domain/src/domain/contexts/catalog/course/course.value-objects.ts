export const Modalities = { online: 'online', inPerson: 'in-person', hybrid: 'hybrid' } as const;
export type Modality = (typeof Modalities)[keyof typeof Modalities];
export const Statuses = { draft: 'draft', active: 'active', retired: 'retired' } as const;
export type Status = (typeof Statuses)[keyof typeof Statuses];

export const isModality = (v: string): v is Modality => (Object.values(Modalities) as string[]).includes(v);
export const isStatus = (v: string): v is Status => (Object.values(Statuses) as string[]).includes(v);

export class InvalidCourseError extends Error {}

export class CourseTitle {
	readonly value: string;
	constructor(value: string) {
		if (value.trim() === '') throw new InvalidCourseError('title must not be empty');
		this.value = value;
	}
}
