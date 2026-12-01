import { expect, it } from 'vitest';
import { ServiceError } from './service-error.ts';

it('carries code and details', () => {
	const e = new ServiceError('INVALID_QUERY_PARAMETER', 'm', [{ field: 'f', message: 'x' }]);
	expect(e.code).toBe('INVALID_QUERY_PARAMETER');
	expect(e.details).toHaveLength(1);
});
