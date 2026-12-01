import { expect, it } from 'vitest';
import { ServiceError } from './service-error.ts';

it('carries code and details', () => {
	const e = new ServiceError('INVALID_QUERY_PARAMETER', 'm', [{ field: 'f', message: 'x' }]);
	expect([e.code, e.details.length]).toEqual(['INVALID_QUERY_PARAMETER', 1]);
});
