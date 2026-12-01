import { Then, When } from '@cucumber/cucumber';
import { Ensure, equals, isGreaterThan } from '@serenity-js/assertions';
import { type Answerable, actorCalled, Question } from '@serenity-js/core';
import { GetRequest, LastResponse, Send } from '@serenity-js/rest';

const resolved = <T>(answerable: Answerable<Promise<T>>): Answerable<T> => answerable as unknown as Answerable<T>;
interface CourseList {
	items: { status: string; modality: string }[];
	totalItems: number;
}
const actor = () => actorCalled('API client');
const body = <R>(pick: (b: CourseList) => R) => resolved(Question.about('the course list', async (a) => pick(await a.answer(LastResponse.body<CourseList>()))));

When('the client searches courses with {string}', (query: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/courses?${query}`))));
Then('every returned course has status {string}', (status: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b) => [...new Set(b.items.map((i) => i.status))].join()),
			equals(status),
		),
	),
);
Then('the course total is at least {int}', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b) => b.totalItems),
			isGreaterThan(n - 1),
		),
	),
);
Then('the returned courses span {int} modalities and {int} statuses', (m: number, s: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b) => `${new Set(b.items.map((i) => i.modality)).size}/${new Set(b.items.map((i) => i.status)).size}`),
			equals(`${m}/${s}`),
		),
	),
);
