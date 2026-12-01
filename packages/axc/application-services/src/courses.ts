import { type CourseEntityReference, type CourseRepository, isCourseModality, isCourseStatus } from '@axc/domain';
import { type ErrorDetail, ServiceError } from './service-error.ts';

export interface CourseSearchResult {
	items: CourseEntityReference[];
	page: number;
	pageSize: number;
	totalItems: number;
	totalPages: number;
}

const SORTS = ['title', 'createdAt', 'updatedAt'] as const;
type CourseSort = (typeof SORTS)[number];
const isSort = (v: string): v is CourseSort => (SORTS as readonly string[]).includes(v);

const toInt = (v: string, min: number, max: number): number | undefined => {
	const n = /^\d+$/.test(v) ? Number(v) : Number.NaN;
	return n >= min && n <= max ? n : undefined;
};

export function createCourseService(repo: CourseRepository) {
	return {
		async search(query: Record<string, string>): Promise<CourseSearchResult> {
			const { q, modality, status, tag, page = '1', pageSize = '10', sort = 'title' } = query;
			const details: ErrorDetail[] = [];
			if (modality !== undefined && !isCourseModality(modality)) details.push({ field: 'modality', message: 'modality must be one of online, in-person, hybrid.' });
			if (status !== undefined && !isCourseStatus(status)) details.push({ field: 'status', message: 'status must be one of draft, active, retired.' });
			const pageNum = toInt(page, 1, Number.MAX_SAFE_INTEGER);
			if (pageNum === undefined) details.push({ field: 'page', message: 'page must be a positive integer.' });
			const size = toInt(pageSize, 1, 50);
			if (size === undefined) details.push({ field: 'pageSize', message: 'pageSize must be between 1 and 50.' });
			if (!isSort(sort)) details.push({ field: 'sort', message: 'sort must be one of title, createdAt, updatedAt.' });
			if (pageNum === undefined || size === undefined || !isSort(sort) || details.length) {
				throw new ServiceError('INVALID_QUERY_PARAMETER', 'One or more query parameters are invalid.', details);
			}
			const needle = q?.toLowerCase();
			const wantTag = tag?.toLowerCase();
			const matches = (await repo.findAll())
				.map((c) => c.toReference())
				.filter(
					(c) =>
						(!modality || c.modality === modality) &&
						(!status || c.status === status) &&
						(!wantTag || c.tags.some((t) => t.toLowerCase() === wantTag)) &&
						(!needle || [c.title, c.summary, ...c.tags].some((s) => s.toLowerCase().includes(needle))),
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
	};
}
