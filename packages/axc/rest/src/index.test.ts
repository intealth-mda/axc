import { buildApplicationServicesFactory } from '@axc/application-services';
import { describe, expect, it } from 'vitest';
import { createRestApp } from './index.ts';

describe('rest courses', () => {
	const app = createRestApp(buildApplicationServicesFactory({ environment: 'test' }));
	it('lists courses', async () => {
		const res = await app.request('/api/courses?pageSize=2');
		expect(res.status).toBe(200);
		expect(((await res.json()) as { items: unknown[] }).items).toHaveLength(2);
	});
	it('maps validation error to 400', async () => {
		const res = await app.request('/api/courses?pageSize=99');
		expect(res.status).toBe(400);
		expect(((await res.json()) as { error: { code: string } }).error.code).toBe('INVALID_QUERY_PARAMETER');
	});
});
