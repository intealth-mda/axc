import { Then, When } from '@cucumber/cucumber';
import { contain, Ensure, equals, isLessThan, isTrue, not } from '@serenity-js/assertions';
import { type Answerable, actorCalled, Question } from '@serenity-js/core';
import { GetRequest, LastResponse, Send } from '@serenity-js/rest';

const resolved = <T>(answerable: Answerable<Promise<T>>): Answerable<T> => answerable as unknown as Answerable<T>;
interface Course {
	id: string;
	modality: string;
	status: string;
	tags: string[];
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

When('the client searches courses with {string}', (qs: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/courses${qs ? `?${qs}` : ''}`))));
Then('the response status is {int}', (status: number) => actor().attemptsTo(Ensure.that(resolved(LastResponse.status()), equals(status))));
Then('the page is {int} with page size {int}', (p: number, s: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => `${b.page}/${b.pageSize}`),
			equals(`${p}/${s}`),
		),
	),
);
Then('there are {int} items', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.length),
			equals(n),
		),
	),
);
Then('total items is at least {int}', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.totalItems),
			not(isLessThan(n)),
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
Then('the results span 3 modalities and 3 statuses', () =>
	actor().attemptsTo(
		Send.a(GetRequest.to('/api/courses?pageSize=50')),
		Ensure.that(
			body((b: Page) => new Set(b.items.map((c) => c.modality)).size * 10 + new Set(b.items.map((c) => c.status)).size),
			equals(33),
		),
		Ensure.that(
			body((b: Page) => new Set(b.items.flatMap((c) => c.tags)).size > 3),
			isTrue(),
		),
	),
);
Then('the item ids include {string}', (id: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.map((c) => c.id)),
			contain(id),
		),
	),
);
Then('the item ids are {string}', (ids: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.map((c) => c.id).join(',')),
			equals(ids),
		),
	),
);
Then('every item has {word} {string}', (field: string, value: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Page) => b.items.length > 0 && b.items.every((c) => (field === 'tag' ? c.tags.some((t) => t.toLowerCase() === value) : (field === 'modality' ? c.modality : c.status) === value))),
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
