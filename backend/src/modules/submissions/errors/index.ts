export type SubmissionErrorCode =
	| "UNAUTHENTICATED"
	| "FORBIDDEN"
	| "SUBMISSION_NOT_FOUND"
	| "FILE_NOT_FOUND"
	| "DOCUMENT_NOT_FOUND"
	| "REVIEW_ASSIGNMENT_NOT_FOUND"
	| "INVALID_SUBMISSION"
	| "INVALID_STATUS_TRANSITION"
	| "EDITORIAL_SECTION_FORBIDDEN"
	| "INVALID_FILE_TYPE"
	| "FILE_TOO_LARGE"
	| "MISSING_REQUIRED_FILES"
	| "RESUBMISSION_NOT_ALLOWED"
	| "REVIEWER_ALREADY_ASSIGNED"
	| "REVIEWER_NOT_FOUND"
	| "USER_NOT_FOUND";

export class SubmissionDomainError extends Error {
	readonly code: SubmissionErrorCode;
	readonly httpStatus: number;

	constructor(code: SubmissionErrorCode, httpStatus: number) {
		super(code);
		this.name = "SubmissionDomainError";
		this.code = code;
		this.httpStatus = httpStatus;
	}
}
