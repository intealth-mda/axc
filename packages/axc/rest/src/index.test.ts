import { buildApplicationServicesFactory } from '@axc/application-services';
import { describe, expect, it } from 'vitest';
import { createRestApp } from './index.ts';

const app = createRestApp(buildApplicationServicesFactory({ environment: 'test' }));
const json = (method: string, body: string) => ({ method, body, headers: { 'Content-Type': 'application/json' } });

describe('rest app', () => {
	it('routes courses and maps errors to status', async () => {
		expect((await app.request('/api/courses')).status).toBe(200);
		const bad = await app.request('/api/courses?pageSize=99');
		expect(bad.status).toBe(400);
		expect(await bad.json()).toMatchObject({ error: { code: 'INVALID_QUERY_PARAMETER', details: [{ field: 'pageSize' }] } });
	});
	it('creates (201), reads, lists and patches enrollment requests', async () => {
		const res = await app.request('/api/enrollment-requests', json('POST', JSON.stringify({ courseId: 'course-001', learnerEmail: 'r@t.org', justification: 'x'.repeat(30) })));
		expect(res.status).toBe(201);
		const { id } = (await res.json()) as { id: string };
		expect((await app.request(`/api/enrollment-requests/${id}`)).status).toBe(200);
		expect((await app.request('/api/enrollment-requests?status=pending')).status).toBe(200);
		expect((await app.request(`/api/enrollment-requests/${id}/status`, json('PATCH', '{"status":"approved","changedBy":"r"}'))).status).toBe(200);
		expect((await app.request(`/api/enrollment-requests/${id}/status`, json('PATCH', '{"status":"rejected","changedBy":"r","reason":"x"}'))).status).toBe(409);
		expect((await app.request('/api/enrollment-requests/missing')).status).toBe(404);
		expect((await app.request('/api/enrollment-requests', json('POST', '{bad'))).status).toBe(400);
	});
});
