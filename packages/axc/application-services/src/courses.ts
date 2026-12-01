import { type CourseEntityReference, type CourseRepository, isModality, isStatus } from '@axc/domain';
import { type ErrorDetail, ServiceError } from './service-error.ts';

export interface CourseSearchQuery {
	q?: string | undefined;
	modality?: string | undefined;
	status?: string | undefined;
	tag?: string | undefined;
	page?: string | undefined;
	pageSize?: string | undefined;
	sort?: string | undefined;
}

export interface CourseSearchResult {
	items: CourseEntityReference[];
	page: number;
	pageSize: number;
	totalItems: number;
	totalPages: number;
}

const SORTS = ['title', 'createdAt', 'updatedAt'] as const;
type SortKey = (typeof SORTS)[number];
const isSort = (v: string): v is SortKey => (SORTS as readonly string[]).includes(v);

const toInt = (v: string, min: number, max: number): number | undefined => {
	if (!/^\d+$/.test(v)) return undefined;
	const n = Number(v);
	return n >= min && n <= max ? n : undefined;
};

export function createCourseService(repo: CourseRepository) {
	return {
		async search(query: CourseSearchQuery): Promise<CourseSearchResult> {
			const { q, modality, status, tag, page = '1', pageSize = '10', sort = 'title' } = query;
			const details: ErrorDetail[] = [];
			if (modality !== undefined && !isModality(modality)) details.push({ field: 'modality', message: 'modality must be one of online, in-person, hybrid.' });
			if (status !== undefined && !isStatus(status)) details.push({ field: 'status', message: 'status must be one of draft, active, retired.' });
			const pageN = toInt(page, 1, Number.MAX_SAFE_INTEGER);
			if (pageN === undefined) details.push({ field: 'page', message: 'page must be a positive integer.' });
			const sizeN = toInt(pageSize, 1, 50);
			if (sizeN === undefined) details.push({ field: 'pageSize', message: 'pageSize must be between 1 and 50.' });
			if (!isSort(sort)) details.push({ field: 'sort', message: 'sort must be one of title, createdAt, updatedAt.' });
			if (pageN === undefined || sizeN === undefined || !isSort(sort) || details.length > 0) {
				throw new ServiceError('INVALID_QUERY_PARAMETER', 'One or more query parameters are invalid.', details);
			}
			const kw = q?.toLowerCase();
			const tg = tag?.toLowerCase();
			const matches = (await repo.findAll())
				.map((c) => c.toReference())
				.filter(
					(c) =>
						(!kw || [c.title, c.summary, ...c.tags].some((s) => s.toLowerCase().includes(kw))) && (!modality || c.modality === modality) && (!status || c.status === status) && (!tg || c.tags.some((t) => t.toLowerCase() === tg)),
				)
				.sort((a, b) => a[sort].localeCompare(b[sort]) || a.id.localeCompare(b.id));
			return {
				items: matches.slice((pageN - 1) * sizeN, pageN * sizeN),
				page: pageN,
				pageSize: sizeN,
				totalItems: matches.length,
				totalPages: Math.ceil(matches.length / sizeN),
			};
		},
	};
}
