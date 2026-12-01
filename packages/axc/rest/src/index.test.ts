import { buildApplicationServicesFactory } from '@axc/application-services';
import { describe, expect, it } from 'vitest';
import { createRestApp } from './index.ts';

const app = createRestApp(buildApplicationServicesFactory({ environment: 'test' }));
const post = (path: string, body: string, method = 'POST') => app.request(path, { method, body, headers: { 'Content-Type': 'application/json' } });

describe('rest app', () => {
	it('serves health and courses', async () => {
		expect((await app.request('/health')).status).toBe(200);
		expect((await app.request('/api/courses?pageSize=99')).status).toBe(400);
	});
	it('creates then reads an enrollment request and maps errors', async () => {
		const res = await post('/api/enrollment-requests', JSON.stringify({ courseId: 'course-001', learnerEmail: 'r@x.org', justification: 'x'.repeat(25) }));
		expect(res.status).toBe(201);
		const { id } = (await res.json()) as { id: string };
		expect((await app.request(`/api/enrollment-requests/${id}`)).status).toBe(200);
		expect((await app.request('/api/enrollment-requests?courseId=course-001')).status).toBe(200);
		expect((await post(`/api/enrollment-requests/${id}/status`, '{bad', 'PATCH')).status).toBe(400);
		expect((await app.request('/api/enrollment-requests/nope')).status).toBe(404);
	});
});
