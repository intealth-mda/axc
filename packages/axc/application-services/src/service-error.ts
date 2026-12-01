export type ServiceErrorCode = 'INVALID_QUERY_PARAMETER';
export interface ErrorDetail {
	field: string;
	message: string;
}
export class ServiceError extends Error {
	readonly code: ServiceErrorCode;
	readonly details: ErrorDetail[];
	constructor(code: ServiceErrorCode, message: string, details: ErrorDetail[]) {
		super(message);
		this.code = code;
		this.details = details;
	}
}
