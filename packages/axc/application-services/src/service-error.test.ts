import { describe, expect, it } from 'vitest';
import { ServiceError } from './service-error.ts';

describe('ServiceError', () => {
	it('carries code and details', () => {
		const e = new ServiceError('INVALID_REQUEST', 'bad', [{ field: 'x', message: 'y' }]);
		expect(e.code).toBe('INVALID_REQUEST');
		expect(e.details).toEqual([{ field: 'x', message: 'y' }]);
		expect(new ServiceError('COURSE_NOT_FOUND', 'm').details).toEqual([]);
	});
});
