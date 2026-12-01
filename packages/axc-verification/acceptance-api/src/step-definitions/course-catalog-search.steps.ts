import { Then, When } from '@cucumber/cucumber';
import { contain, Ensure, equals, isLessThan, isTrue, not } from '@serenity-js/assertions';
import { type Answerable, actorCalled, Question } from '@serenity-js/core';
import { GetRequest, LastResponse, Send } from '@serenity-js/rest';

const resolved = <T>(answerable: Answerable<Promise<T>>): Answerable<T> => answerable as unknown as Answerable<T>;
interface Course {
	id: string;
	title: string;
	modality: string;
	status: string;
	tags: string[];
	createdAt: string;
	updatedAt: string;
}
interface CoursePage {
	items: Course[];
	page: number;
	pageSize: number;
	totalItems: number;
	totalPages: number;
}
interface ErrorBody {
	error: { code: string; message: string; details: { field: string }[] };
}
const actor = () => actorCalled('API client');
const body = <B, R>(pick: (b: B) => R) => resolved(Question.about('the response body', async (a) => pick(await a.answer(LastResponse.body<B>()))));

When('the client searches courses with {string}', (query: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/courses${query ? `?${query}` : ''}`))));
Then('the response status is {int}', (status: number) => actor().attemptsTo(Ensure.that(resolved(LastResponse.status()), equals(status))));
Then('the page is {int} with page size {int} and {int} items', (page: number, size: number, n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => `${b.page}/${b.pageSize}/${b.items.length}`),
			equals(`${page}/${size}/${n}`),
		),
	),
);
Then('the catalog totals at least {int} courses', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.totalItems),
			not(isLessThan(n)),
		),
	),
);
Then('the catalog has {int} total items over {int} pages', (n: number, p: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => `${b.totalItems}/${b.totalPages}`),
			equals(`${n}/${p}`),
		),
	),
);
Then('the results span {int} modalities and {int} statuses', (m: number, s: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => `${new Set(b.items.map((c) => c.modality)).size}/${new Set(b.items.map((c) => c.status)).size}`),
			equals(`${m}/${s}`),
		),
	),
);
Then('the results are sorted by {string}', (key: 'title' | 'createdAt' | 'updatedAt') =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.items.every((c, i, a) => i === 0 || (a[i - 1]?.[key] ?? '') <= c[key])),
			isTrue(),
		),
	),
);
Then('the result ids are {string}', (ids: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) =>
				b.items
					.map((c) => c.id)
					.sort()
					.join(','),
			),
			equals(ids),
		),
	),
);
Then('every result has {word} {string}', (field: string, value: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.items.length > 0 && b.items.every((c) => (field === 'tag' ? c.tags.map((t) => t.toLowerCase()).includes(value) : (field === 'modality' ? c.modality : c.status) === value))),
			isTrue(),
		),
	),
);
Then('the error code is {string}', (code: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: ErrorBody) => b.error.code),
			equals(code),
		),
	),
);
Then('the error names field {string}', (field: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: ErrorBody) => b.error.details.map((d) => d.field)),
			contain(field),
		),
	),
);
