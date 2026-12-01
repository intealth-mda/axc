import { Given, Then, When } from '@cucumber/cucumber';
import { contain, Ensure, equals, isTrue } from '@serenity-js/assertions';
import { type Answerable, actorCalled, Question } from '@serenity-js/core';
import { GetRequest, LastResponse, PatchRequest, PostRequest, Send } from '@serenity-js/rest';

const resolved = <T>(answerable: Answerable<Promise<T>>): Answerable<T> => answerable as unknown as Answerable<T>;
interface Course {
	modality: string;
	status: string;
	tags: string[];
	createdAt: string;
}
interface CoursePage {
	items: Course[];
	totalItems: number;
}
interface Enrollment {
	id: string;
	status: string;
	learnerEmail: string;
	statusHistory: { fromStatus: string | null; toStatus: string }[];
}
interface ErrorBody {
	error: { code: string; details: { field: string }[] };
}
const actor = () => actorCalled('API client');
const body = <B, R>(pick: (b: B) => R) => resolved(Question.about('the response body', async (a) => pick(await a.answer(LastResponse.body<B>()))));
let lastId = '';

Given('learner {string} requested course {string}', async (learnerEmail: string, courseId: string) => {
	await actor().attemptsTo(Send.a(PostRequest.to('/api/enrollment-requests').with({ courseId, learnerEmail, justification: 'I need this course for upcoming project work.' })));
	const b = await actor().answer(LastResponse.body<Partial<Enrollment>>());
	if (b.id) lastId = b.id;
});
When('the client searches courses with {string}', (q: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/courses?${q}`))));
When('the client submits an enrollment request:', (json: string) => actor().attemptsTo(Send.a(PostRequest.to('/api/enrollment-requests').with(JSON.parse(json)))));
When('the client looks up that enrollment request', () => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests/${lastId}`))));
When('the client looks up enrollment request {string}', (id: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests/${id}`))));
When('the client lists enrollment requests with {string}', (q: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests?${q}`))));
When('the reviewer changes that request with:', (json: string) => actor().attemptsTo(Send.a(PatchRequest.to(`/api/enrollment-requests/${lastId}/status`).with(JSON.parse(json)))));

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
Then('every returned course is {string} and {string}', (m: string, s: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.items.length > 0 && b.items.every((c) => c.modality === m && c.status === s)),
			isTrue(),
		),
	),
);
Then('every returned course has tag {string}', (t: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.items.length > 0 && b.items.every((c) => c.tags.includes(t))),
			isTrue(),
		),
	),
);
Then('at most {int} courses are returned sorted by createdAt', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.items.length <= n && b.items.every((c, i, a) => i === 0 || (a[i - 1]?.createdAt ?? '') <= c.createdAt)),
			isTrue(),
		),
	),
);
Then('{int} courses are returned', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.items.length),
			equals(n),
		),
	),
);
Then('the seed has at least 12 courses with every modality and status', () =>
	actor().attemptsTo(
		Ensure.that(
			body((b: CoursePage) => b.totalItems >= 12 && new Set(b.items.map((c) => c.modality)).size === 3 && new Set(b.items.map((c) => c.status)).size === 3 && new Set(b.items.flatMap((c) => c.tags)).size > 3),
			isTrue(),
		),
	),
);
Then('the request status is {string}', (s: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Enrollment) => b.status),
			equals(s),
		),
	),
);
Then('the history is {string}', (h: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Enrollment) => b.statusHistory.map((e) => `${e.fromStatus ?? 'null'}>${e.toStatus}`).join(',')),
			equals(h),
		),
	),
);
Then('the listed learners are {string}', (e: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: Enrollment[]) => b.map((x) => x.learnerEmail).join(',')),
			equals(e),
		),
	),
);
