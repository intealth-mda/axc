import { buildApplicationServicesFactory } from '@axc/application-services';
import { describe, expect, it } from 'vitest';
import { createRestApp } from './index.ts';

const app = () => createRestApp(buildApplicationServicesFactory({ environment: 'test' }));

describe('rest app', () => {
	it('serves course search and maps errors to status', async () => {
		const a = app();
		expect((await a.request('/api/courses')).status).toBe(200);
		const bad = await a.request('/api/courses?pageSize=0');
		expect(bad.status).toBe(400);
		expect(await bad.json()).toMatchObject({ error: { code: 'INVALID_QUERY_PARAMETER' } });
		expect((await a.request('/api/enrollment-requests/nope')).status).toBe(404);
	});
	it('creates with 201 and rejects bad JSON with 400', async () => {
		const a = app();
		const post = (body: string) => a.request('/api/enrollment-requests', { method: 'POST', body, headers: { 'Content-Type': 'application/json' } });
		expect((await post(JSON.stringify({ courseId: 'course-001', learnerEmail: 'a@b.org', justification: 'x'.repeat(25) }))).status).toBe(201);
		expect((await post('{bad')).status).toBe(400);
	});
});
