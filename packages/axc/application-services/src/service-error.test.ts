import { expect, it } from 'vitest';
import { ServiceError } from './service-error.ts';

it('carries code and details', () => {
	const e = new ServiceError('INVALID_REQUEST', 'bad', [{ field: 'x', message: 'y' }]);
	expect([e.code, e.details.length, e.message]).toEqual(['INVALID_REQUEST', 1, 'bad']);
});
