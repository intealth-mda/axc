import { Then, When } from '@cucumber/cucumber';
import { contain, Ensure, equals, isTrue } from '@serenity-js/assertions';
import { type Answerable, actorCalled, Question } from '@serenity-js/core';
import { GetRequest, LastResponse, Send } from '@serenity-js/rest';

const resolved = <T>(answerable: Answerable<Promise<T>>): Answerable<T> => answerable as unknown as Answerable<T>;
interface CourseItem {
	title: string;
	summary: string;
	modality: string;
	status: string;
	tags: string[];
	createdAt: string;
	updatedAt: string;
}
interface CoursePage {
	items: CourseItem[];
	page: number;
	pageSize: number;
	totalItems: number;
}
interface ErrorBody {
	error: { code: string; details: { field: string }[] };
}
const actor = () => actorCalled('API client');
const body = <B, R>(pick: (b: B) => R) => resolved(Question.about('the response body', async (a) => pick(await a.answer(LastResponse.body<B>()))));
const every = (test: (c: CourseItem) => boolean) => body((b: CoursePage) => b.items.length > 0 && b.items.every(test));

When('the client searches courses with {string}', (qs: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/courses${qs}`))));
Then('the response status is {int}', (status: number) => actor().attemptsTo(Ensure.that(resolved(LastResponse.status()), equals(status))));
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
Then('the page is {int} with page size {int} and at most {int} items', (page: number, size: number, max: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => `${b.page}/${b.pageSize}/${b.items.length <= max}/${b.items.length > 0}`),
			equals(`${page}/${size}/true/true`),
		),
	),
);
Then('the catalog holds at least 12 courses of mixed modality, status and tags', () =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.totalItems >= 12 && new Set(b.items.map((c) => c.modality)).size === 3 && new Set(b.items.map((c) => c.status)).size === 3 && new Set(b.items.flatMap((c) => c.tags)).size > 5),
			isTrue(),
		),
	),
);
Then('every course mentions {string}', (word: string) =>
	actor().attemptsTo(
		Ensure.that(
			every((c) => [c.title, c.summary, ...c.tags].some((s) => s.toLowerCase().includes(word))),
			isTrue(),
		),
	),
);
Then('every course has modality {string}', (v: string) =>
	actor().attemptsTo(
		Ensure.that(
			every((c) => c.modality === v),
			isTrue(),
		),
	),
);
Then('every course has status {string}', (v: string) =>
	actor().attemptsTo(
		Ensure.that(
			every((c) => c.status === v),
			isTrue(),
		),
	),
);
Then('every course is tagged {string}', (tag: string) =>
	actor().attemptsTo(
		Ensure.that(
			every((c) => c.tags.includes(tag)),
			isTrue(),
		),
	),
);
Then('the courses are sorted by {string}', (field: 'createdAt') =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.items.every((c, i, all) => i === 0 || (all[i - 1]?.[field] ?? '') <= c[field])),
			isTrue(),
		),
	),
);
Then('the course list is empty', () =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.items.length),
			equals(0),
		),
	),
);
