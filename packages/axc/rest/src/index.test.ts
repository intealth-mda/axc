import { buildApplicationServicesFactory } from '@axc/application-services';
import { describe, expect, it } from 'vitest';
import { createRestApp, restHandlerCreator } from './index.ts';

const factory = buildApplicationServicesFactory({ environment: 'test' });
const app = createRestApp(factory);

describe('rest', () => {
	it('lists courses', async () => {
		const res = await app.request('/api/courses?pageSize=3');
		expect(res.status).toBe(200);
		expect(((await res.json()) as { items: unknown[] }).items).toHaveLength(3);
	});
	it('maps ServiceError to 400', async () => {
		const res = await app.request('/api/courses?sort=nope');
		expect(res.status).toBe(400);
		expect(((await res.json()) as { error: { code: string } }).error.code).toBe('INVALID_QUERY_PARAMETER');
	});
	it('serves health and builds a handler', async () => {
		expect((await app.request('/health')).status).toBe(200);
		expect(typeof restHandlerCreator(factory)).toBe('function');
	});
});
