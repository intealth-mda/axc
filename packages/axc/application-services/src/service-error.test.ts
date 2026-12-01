import { describe, expect, it } from 'vitest';
import { invalidRequest, ServiceError } from './service-error.ts';

describe('ServiceError', () => {
	it('carries code and details', () => {
		const e = invalidRequest([{ field: 'f', message: 'm' }]);
		expect(e).toBeInstanceOf(ServiceError);
		expect([e.code, e.details[0]?.field]).toEqual(['INVALID_REQUEST', 'f']);
	});
});
