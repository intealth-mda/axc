import { type CourseEntityReference, type CourseRepository, isCourseModality, isCourseStatus } from '@axc/domain';
import { ServiceError, type ServiceErrorDetail } from './service-error.ts';

interface SearchCoursesQuery {
	q?: string | undefined;
	modality?: string | undefined;
	status?: string | undefined;
	tag?: string | undefined;
	page?: string | undefined;
	pageSize?: string | undefined;
	sort?: string | undefined;
}

export interface CoursePage {
	items: CourseEntityReference[];
	page: number;
	pageSize: number;
	totalItems: number;
	totalPages: number;
}

const SORTS = ['title', 'createdAt', 'updatedAt'] as const;
type SortKey = (typeof SORTS)[number];
const isSort = (v: string): v is SortKey => (SORTS as readonly string[]).includes(v);

const toInt = (v: string | undefined, def: number, min: number, max: number): number | undefined => {
	if (v === undefined) return def;
	if (!/^\d+$/.test(v)) return undefined;
	const n = Number(v);
	return n >= min && n <= max ? n : undefined;
};

export function buildCourseService(repo: CourseRepository) {
	return {
		async search(query: SearchCoursesQuery): Promise<CoursePage> {
			const { q, modality, status, tag, page: rawPage, pageSize: rawSize, sort = 'title' } = query;
			const details: ServiceErrorDetail[] = [];
			if (modality !== undefined && !isCourseModality(modality)) details.push({ field: 'modality', message: 'modality must be one of online, in-person, hybrid.' });
			if (status !== undefined && !isCourseStatus(status)) details.push({ field: 'status', message: 'status must be one of draft, active, retired.' });
			const page = toInt(rawPage, 1, 1, Number.MAX_SAFE_INTEGER);
			if (page === undefined) details.push({ field: 'page', message: 'page must be a positive integer.' });
			const pageSize = toInt(rawSize, 10, 1, 50);
			if (pageSize === undefined) details.push({ field: 'pageSize', message: 'pageSize must be between 1 and 50.' });
			if (!isSort(sort)) details.push({ field: 'sort', message: 'sort must be one of title, createdAt, updatedAt.' });
			if (details.length > 0 || page === undefined || pageSize === undefined || !isSort(sort)) {
				throw new ServiceError('INVALID_QUERY_PARAMETER', 'One or more query parameters are invalid.', details);
			}
			const needle = q?.trim().toLowerCase();
			const tagNeedle = tag?.toLowerCase();
			const matches = (await repo.getAll())
				.map((c) => c.toReference())
				.filter(
					(c) =>
						(!needle || [c.title, c.summary, ...c.tags].some((s) => s.toLowerCase().includes(needle))) &&
						(!modality || c.modality === modality) &&
						(!status || c.status === status) &&
						(!tagNeedle || c.tags.some((t) => t.toLowerCase() === tagNeedle)),
				)
				.sort((a, b) => a[sort].localeCompare(b[sort]));
			return {
				items: matches.slice((page - 1) * pageSize, page * pageSize),
				page,
				pageSize,
				totalItems: matches.length,
				totalPages: Math.ceil(matches.length / pageSize),
			};
		},
	};
}
