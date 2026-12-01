import { Given, Then, When } from '@cucumber/cucumber';
import { contain, Ensure, equals } from '@serenity-js/assertions';
import { type Answerable, actorCalled, Question } from '@serenity-js/core';
import { GetRequest, LastResponse, PatchRequest, PostRequest, Send } from '@serenity-js/rest';

const resolved = <T>(answerable: Answerable<Promise<T>>): Answerable<T> => answerable as unknown as Answerable<T>;
interface EnrollmentRequest {
	id: string;
	status: string;
	statusHistory: { fromStatus: string | null; toStatus: string }[];
}
interface ErrorBody {
	error: { code: string; details: { field: string }[] };
}
const actor = () => actorCalled('API client');
const body = <B, R>(pick: (b: B) => R) => resolved(Question.about('the response body', async (a) => pick(await a.answer(LastResponse.body<B>()))));
let lastId = '';

const submit = async (payload: object) => {
	await actor().attemptsTo(Send.a(PostRequest.to('/api/enrollment-requests').with(payload)));
	const created = await actor().answer(LastResponse.body<EnrollmentRequest>());
	if (created.id) lastId = created.id;
};
const changeStatus = (payload: object) => actor().attemptsTo(Send.a(PatchRequest.to(`/api/enrollment-requests/${lastId}/status`).with(payload)));

Given('learner {string} requested course {string}', (learnerEmail: string, courseId: string) => submit({ courseId, learnerEmail, justification: 'I need this course for upcoming project work.' }));
When('the client submits an enrollment request:', (json: string) => submit(JSON.parse(json)));
When('the client looks up that enrollment request', () => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests/${lastId}`))));
When('the client looks up enrollment request {string}', (id: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests/${id}`))));
When("the client changes that request's status with:", (json: string) => changeStatus(JSON.parse(json)));
When("the client changes that request's status through {string}", async (path: string) => {
	for (const status of path.split(',')) await changeStatus({ status, changedBy: 'reviewer@example.org', reason: 'Reviewed by the training team.' });
});
When('the client lists enrollment requests filtered by {string}', (query: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests?${query}`))));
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
Then('the request status is {string}', (status: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: EnrollmentRequest) => b.status),
			equals(status),
		),
	),
);
Then('the status history reads {string}', (history: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: EnrollmentRequest) => b.statusHistory.map((h) => `${h.fromStatus}>${h.toStatus}`).join()),
			equals(history),
		),
	),
);
Then('the listed request count is {int}', (n: number) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: EnrollmentRequest[]) => b.length),
			equals(n),
		),
	),
);
