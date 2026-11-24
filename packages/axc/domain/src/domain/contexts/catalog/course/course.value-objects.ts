export const Modalities = { online: 'online', inPerson: 'in-person', hybrid: 'hybrid' } as const;
export type Modality = (typeof Modalities)[keyof typeof Modalities];
export const CourseStatuses = { draft: 'draft', active: 'active', retired: 'retired' } as const;
export type CourseStatus = (typeof CourseStatuses)[keyof typeof CourseStatuses];

export const isModality = (value: string): value is Modality => (Object.values(Modalities) as string[]).includes(value);
export const isCourseStatus = (value: string): value is CourseStatus => (Object.values(CourseStatuses) as string[]).includes(value);
