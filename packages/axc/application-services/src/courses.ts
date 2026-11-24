import { type CourseEntityReference, type CourseRepository, isCourseStatus, isModality } from '@axc/domain';
import { ServiceError, type ServiceErrorDetail } from './service-error.ts';

interface SearchCoursesQuery {
	readonly q?: string | undefined;
	readonly modality?: string | undefined;
	readonly status?: string | undefined;
	readonly tag?: string | undefined;
	readonly page?: string | undefined;
	readonly pageSize?: string | undefined;
	readonly sort?: string | undefined;
}

export interface CoursePage {
	items: CourseEntityReference[];
	page: number;
	pageSize: number;
	totalItems: number;
	totalPages: number;
}

const SORTS = ['title', 'createdAt', 'updatedAt'] as const;
type Sort = (typeof SORTS)[number];
const isSort = (v: string): v is Sort => (SORTS as readonly string[]).includes(v);

const toInt = (v: string, min: number, max: number): number | undefined => {
	if (!/^\d+$/.test(v)) return undefined;
	const n = Number(v);
	return n >= min && n <= max ? n : undefined;
};

export const buildCourseService = (repo: CourseRepository) => ({
	async search(query: SearchCoursesQuery): Promise<CoursePage> {
		const { q, modality, status, tag, page = '1', pageSize = '10', sort = 'title' } = query;
		const details: ServiceErrorDetail[] = [];
		if (modality !== undefined && !isModality(modality)) details.push({ field: 'modality', message: 'modality must be one of online, in-person, hybrid.' });
		if (status !== undefined && !isCourseStatus(status)) details.push({ field: 'status', message: 'status must be one of draft, active, retired.' });
		const pageNum = toInt(page, 1, Number.MAX_SAFE_INTEGER);
		if (pageNum === undefined) details.push({ field: 'page', message: 'page must be a positive integer.' });
		const size = toInt(pageSize, 1, 50);
		if (size === undefined) details.push({ field: 'pageSize', message: 'pageSize must be between 1 and 50.' });
		if (!isSort(sort)) details.push({ field: 'sort', message: 'sort must be one of title, createdAt, updatedAt.' });
		if (pageNum === undefined || size === undefined || !isSort(sort) || details.length > 0) throw new ServiceError('INVALID_QUERY_PARAMETER', 'One or more query parameters are invalid.', details);

		const needle = q?.toLowerCase();
		const wantTag = tag?.toLowerCase();
		const matches = (await repo.getAll())
			.map((c) => c.toReference())
			.filter(
				(c) =>
					(modality === undefined || c.modality === modality) &&
					(status === undefined || c.status === status) &&
					(wantTag === undefined || c.tags.some((t) => t.toLowerCase() === wantTag)) &&
					(needle === undefined || [c.title, c.summary, ...c.tags].some((s) => s.toLowerCase().includes(needle))),
			)
			.sort((a, b) => a[sort].localeCompare(b[sort]));
		return {
			items: matches.slice((pageNum - 1) * size, pageNum * size),
			page: pageNum,
			pageSize: size,
			totalItems: matches.length,
			totalPages: Math.ceil(matches.length / size),
		};
	},
});
