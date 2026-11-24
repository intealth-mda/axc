import { Given, Then, When } from '@cucumber/cucumber';
import { Ensure, equals, isTrue } from '@serenity-js/assertions';
import { type Answerable, actorCalled, Question } from '@serenity-js/core';
import { GetRequest, LastResponse, PatchRequest, PostRequest, Send } from '@serenity-js/rest';

const resolved = <T>(answerable: Answerable<Promise<T>>): Answerable<T> => answerable as unknown as Answerable<T>;
interface EnrollmentRequest {
	id: string;
	courseId: string;
	learnerEmail: string;
	status: string;
	statusHistory: { fromStatus: string | null; toStatus: string }[];
}
const actor = () => actorCalled('API client');
const body = <B, R>(pick: (b: B) => R) => resolved(Question.about('the response body', async (a) => pick(await a.answer(LastResponse.body<B>()))));
const justification = 'I need this course to prepare for upcoming secure development work.';
let lastId = '';

const submit = async (payload: object) => {
	await actor().attemptsTo(Send.a(PostRequest.to('/api/enrollment-requests').with(payload)));
	if ((await actor().answer(LastResponse.status())) === 201) lastId = (await actor().answer(LastResponse.body<EnrollmentRequest>())).id;
};
const patch = (payload: object) => actor().attemptsTo(Send.a(PatchRequest.to(`/api/enrollment-requests/${lastId}/status`).with(payload)));

Given('learner {string} has requested course {string}', (learnerEmail: string, courseId: string) => submit({ courseId, learnerEmail, justification }));
When('learner {string} requests course {string} again', (learnerEmail: string, courseId: string) => submit({ courseId, learnerEmail, justification }));
Given(/^that request is (pending|approved|cancelled) by "([^"]+)"$/, async (status: string, changedBy: string) => {
	if (status !== 'pending') await patch({ status, changedBy });
});
When('the client submits an enrollment request:', (json: string) => submit(JSON.parse(json)));
When('the client looks up that request', () => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests/${lastId}`))));
When('the client looks up request {string}', (id: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests/${id}`))));
When("the client changes that request's status with:", (json: string) => patch(JSON.parse(json)));
When('the client lists enrollment requests with {string}', (qs: string) => actor().attemptsTo(Send.a(GetRequest.to(`/api/enrollment-requests?${qs}`))));
Then('the request status is {string}', (status: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: EnrollmentRequest) => b.status),
			equals(status),
		),
	),
);
Then('the status history is {string}', (history: string) =>
	actor().attemptsTo(
		Ensure.that(
			body((b: EnrollmentRequest) => b.statusHistory.map((h) => `${h.fromStatus}>${h.toStatus}`).join(',')),
			equals(history),
		),
	),
);
Then(/^(\d+) listed requests? match(?:es)? "([^"]+)"$/, (count: string, qs: string) => {
	const filters = [...new URLSearchParams(qs).entries()] as [keyof EnrollmentRequest, string][];
	return actor().attemptsTo(
		Ensure.that(
			body((b: { items: EnrollmentRequest[] }) => b.items.length === Number(count) && b.items.every((r) => filters.every(([k, v]) => r[k] === v))),
			isTrue(),
		),
	);
});
