import { Then, When } from '@cucumber/cucumber';
import { contain, Ensure, equals, isGreaterThan, isTrue, not } from '@serenity-js/assertions';
import { type Answerable, actorCalled, Question } from '@serenity-js/core';
import { GetRequest, LastResponse, Send } from '@serenity-js/rest';

const resolved = <T>(answerable: Answerable<Promise<T>>): Answerable<T> => answerable as unknown as Answerable<T>;
interface Course {
	id: string;
	title: string;
	summary: string;
	modality: string;
	status: string;
	tags: string[];
	createdAt: string;
}
interface Page {
	items: Course[];
	page: number;
	pageSize: number;
	totalItems: number;
	totalPages: number;
}
interface ErrorBody {
	error: { code: string; details: { field: string }[] };
}
const actor = () => actorCalled('API client');
const body = <B, R>(pick: (b: B) => R) => resolved(Question.about('the response body', async (a) => pick(await a.answer(LastResponse.body<B>()))));
const uniq = (xs: string[]) => [...new Set(xs)].sort().join(',');

When('the client searches courses with {string}', (query: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/courses${query ? `?${query}` : ''}`))));
Then('the response status is {int}', (status: number) => actor().attemptsTo(Ensure.that(resolved(LastResponse.status()), equals(status))));
Then('the page is {int} with page size {int}', (page: number, size: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => `${b.page}/${b.pageSize}`),
			equals(`${page}/${size}`),
		),
	),
);
Then('there are at least {int} total courses', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.totalItems),
			isGreaterThan(n - 1),
		),
	),
);
Then('there are at most {int} items', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.length),
			not(isGreaterThan(n)),
		),
	),
);
Then('total pages is {int}', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.totalPages),
			equals(n),
		),
	),
);
Then('the results span modalities {string}', (list: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => uniq(b.items.map((c) => c.modality))),
			equals(list),
		),
	),
);
Then('the results span statuses {string}', (list: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => uniq(b.items.map((c) => c.status))),
			equals(list),
		),
	),
);
Then('every result mentions {string}', (word: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.length > 0 && b.items.every((c) => [c.title, c.summary, ...c.tags].some((s) => s.toLowerCase().includes(word)))),
			isTrue(),
		),
	),
);
Then('the result ids include {string}', (id: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.map((c) => c.id)),
			contain(id),
		),
	),
);
Then('the result ids are {string}', (ids: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.map((c) => c.id).join(',')),
			equals(ids),
		),
	),
);
Then('every result has {word} {string}', (field: string, value: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.length > 0 && b.items.every((c) => (field === 'tag' ? c.tags.some((t) => t.toLowerCase() === value) : (field === 'modality' ? c.modality : c.status) === value))),
			isTrue(),
		),
	),
);
Then('the results are ordered by createdAt', () =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.every((c, i, a) => i === 0 || (a[i - 1]?.createdAt ?? '') <= c.createdAt)),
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
