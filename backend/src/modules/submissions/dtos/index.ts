import { t } from "elysia";

export const SubmissionSectionSchema = t.Union([
	t.Literal("editorial"),
	t.Literal("artigos"),
	t.Literal("entrevistas"),
	t.Literal("traducoes"),
	t.Literal("resenhas"),
]);
export type SubmissionSection = typeof SubmissionSectionSchema.static;

export const SubmissionStatusSchema = t.Union([
	t.Literal("queued"),
	t.Literal("in_review"),
	t.Literal("revisions_required"),
	t.Literal("approved"),
	t.Literal("rejected"),
	t.Literal("published"),
]);
export type SubmissionStatus = typeof SubmissionStatusSchema.static;

export const SubmissionFileRoleSchema = t.Union([
	t.Literal("manuscript"),
	t.Literal("credentials"),
	t.Literal("revision"),
	t.Literal("translation_original"),
	t.Literal("translation_authorization"),
	t.Literal("supplementary"),
]);
export type SubmissionFileRole = typeof SubmissionFileRoleSchema.static;

export const ReviewStatusSchema = t.Union([
	t.Literal("pending"),
	t.Literal("in_progress"),
	t.Literal("completed"),
	t.Literal("declined"),
]);
export type ReviewStatus = typeof ReviewStatusSchema.static;

export const ReviewRecommendationSchema = t.Union([
	t.Literal("approve"),
	t.Literal("minor_revisions"),
	t.Literal("major_revisions"),
	t.Literal("reject"),
]);
export type ReviewRecommendation = typeof ReviewRecommendationSchema.static;

export const OfficialDocumentTypeSchema = t.Union([
	t.Literal("ACC"),
	t.Literal("APC"),
	t.Literal("REC"),
	t.Literal("PUB"),
]);
export type OfficialDocumentType = typeof OfficialDocumentTypeSchema.static;

export const SubmissionError = t.Object({
	error: t.Union([
		t.Literal("UNAUTHENTICATED"),
		t.Literal("FORBIDDEN"),
		t.Literal("SUBMISSION_NOT_FOUND"),
		t.Literal("FILE_NOT_FOUND"),
		t.Literal("DOCUMENT_NOT_FOUND"),
		t.Literal("REVIEW_ASSIGNMENT_NOT_FOUND"),
		t.Literal("INVALID_SUBMISSION"),
		t.Literal("INVALID_STATUS_TRANSITION"),
		t.Literal("EDITORIAL_SECTION_FORBIDDEN"),
		t.Literal("INVALID_FILE_TYPE"),
		t.Literal("FILE_TOO_LARGE"),
		t.Literal("MISSING_REQUIRED_FILES"),
		t.Literal("RESUBMISSION_NOT_ALLOWED"),
		t.Literal("REVIEWER_ALREADY_ASSIGNED"),
		t.Literal("REVIEWER_NOT_FOUND"),
		t.Literal("USER_NOT_FOUND"),
	]),
});
export type SubmissionError = typeof SubmissionError.static;

export const CoauthorInput = t.Object({
	affiliation: t.String({ minLength: 1 }),
	bio: t.Optional(t.String()),
	email: t.String({ format: "email" }),
	lattesUrl: t.Optional(t.String()),
	name: t.String({ minLength: 1 }),
	orcidUrl: t.Optional(t.String()),
	title: t.Optional(t.String()),
});
export type CoauthorInput = typeof CoauthorInput.static;

export const CreateSubmissionBody = t.Object({
	abstract: t.String({ minLength: 10 }),
	abstractEn: t.Optional(t.String()),
	authorAddress: t.Optional(t.String()),
	authorAffiliation: t.String({ minLength: 1 }),
	authorBio: t.String({ minLength: 1 }),
	authorLattesUrl: t.Optional(t.String()),
	authorOrcidUrl: t.String({ minLength: 1 }),
	authorTitle: t.String({ minLength: 1 }),
	blindReviewConfirmed: t.Boolean(),
	coauthors: t.Optional(t.Array(CoauthorInput)),
	commentsToEditor: t.Optional(t.String()),
	conditionsAccepted: t.Boolean(),
	copyrightAccepted: t.Boolean(),
	keywords: t.Array(t.String({ minLength: 1 }), { maxItems: 10, minItems: 1 }),
	keywordsEn: t.Optional(t.Array(t.String({ minLength: 1 }))),
	section: SubmissionSectionSchema,
	submissionNumber: t.Optional(t.Integer({ minimum: 1 })),
	title: t.String({ minLength: 3 }),
	titleEn: t.Optional(t.String()),
	variantSlug: t.Optional(t.String()),
});
export type CreateSubmissionBody = typeof CreateSubmissionBody.static;

export const SubmissionCoauthorReturn = t.Object({
	affiliation: t.String(),
	bio: t.Nullable(t.String()),
	email: t.String(),
	id: t.String(),
	lattesUrl: t.Nullable(t.String()),
	name: t.String(),
	orcidUrl: t.Nullable(t.String()),
	order: t.Integer(),
	title: t.Nullable(t.String()),
});

export const SubmissionFileReturn = t.Object({
	createdAt: t.String(),
	id: t.String(),
	mimeType: t.String(),
	originalName: t.String(),
	role: SubmissionFileRoleSchema,
	sizeBytes: t.Integer(),
	version: t.Integer(),
});

export const ReviewAssignmentReturn = t.Object({
	commentsToAuthor: t.Nullable(t.String()),
	commentsToEditor: t.Nullable(t.String()),
	completedAt: t.Nullable(t.String()),
	createdAt: t.String(),
	dueAt: t.String(),
	id: t.String(),
	recommendation: t.Nullable(ReviewRecommendationSchema),
	reviewerId: t.String(),
	status: ReviewStatusSchema,
	submissionId: t.String(),
});

export const OfficialDocumentReturn = t.Object({
	amountCents: t.Nullable(t.Integer()),
	createdAt: t.String(),
	currency: t.Nullable(t.String()),
	documentCode: t.String(),
	dueAt: t.Nullable(t.String()),
	editorInChiefId: t.Nullable(t.String()),
	id: t.String(),
	issuedAt: t.String(),
	issueYear: t.Integer(),
	managingEditorId: t.Nullable(t.String()),
	revisionNumber: t.Integer(),
	sequenceNumber: t.Integer(),
	submissionId: t.String(),
	type: OfficialDocumentTypeSchema,
	waiverCents: t.Nullable(t.Integer()),
});

export const SubmissionSummaryReturn = t.Object({
	apcCharged: t.Boolean(),
	createdAt: t.String(),
	decidedAt: t.Nullable(t.String()),
	id: t.String(),
	protocolCode: t.String(),
	section: SubmissionSectionSchema,
	status: SubmissionStatusSchema,
	submissionNumber: t.Integer(),
	title: t.String(),
	titleEn: t.Nullable(t.String()),
	updatedAt: t.String(),
});

export const SubmissionDetailReturn = t.Object({
	...SubmissionSummaryReturn.properties,
	abstract: t.String(),
	abstractEn: t.Nullable(t.String()),
	authorAddress: t.Nullable(t.String()),
	authorAffiliation: t.Nullable(t.String()),
	authorBio: t.Nullable(t.String()),
	authorId: t.Nullable(t.String()),
	authorLattesUrl: t.Nullable(t.String()),
	authorName: t.Nullable(t.String()),
	authorOrcidUrl: t.Nullable(t.String()),
	authorTitle: t.Nullable(t.String()),
	blindReviewConfirmed: t.Boolean(),
	coauthors: t.Array(SubmissionCoauthorReturn),
	commentsToEditor: t.Nullable(t.String()),
	conditionsAccepted: t.Boolean(),
	copyrightAccepted: t.Boolean(),
	decisionNotes: t.Nullable(t.String()),
	documents: t.Array(OfficialDocumentReturn),
	files: t.Array(SubmissionFileReturn),
	keywords: t.Array(t.String()),
	keywordsEn: t.Nullable(t.Array(t.String())),
	reviews: t.Array(ReviewAssignmentReturn),
	targetIssue: t.Nullable(t.String()),
	targetVolume: t.Nullable(t.String()),
	targetYear: t.Nullable(t.Integer()),
});
export type SubmissionDetailReturn = typeof SubmissionDetailReturn.static;

export const SubmissionListReturn = t.Object({
	items: t.Array(SubmissionSummaryReturn),
	limit: t.Integer(),
	page: t.Integer(),
	total: t.Integer(),
});
export type SubmissionListReturn = typeof SubmissionListReturn.static;

export const ListMySubmissionsQuery = t.Object({
	limit: t.Optional(t.Numeric({ maximum: 100, minimum: 1 })),
	page: t.Optional(t.Numeric({ minimum: 1 })),
	status: t.Optional(SubmissionStatusSchema),
});

export const ListAdminSubmissionsQuery = t.Object({
	limit: t.Optional(t.Numeric({ maximum: 100, minimum: 1 })),
	page: t.Optional(t.Numeric({ minimum: 1 })),
	search: t.Optional(t.String()),
	section: t.Optional(SubmissionSectionSchema),
	status: t.Optional(SubmissionStatusSchema),
	view: t.Optional(t.Union([t.Literal("queue"), t.Literal("approved"), t.Literal("archive")])),
});

export const AssignReviewerBody = t.Object({
	dueAt: t.Optional(t.String()),
	reviewerId: t.String({ minLength: 1 }),
});
export type AssignReviewerBody = typeof AssignReviewerBody.static;

export const SubmitReviewBody = t.Object({
	commentsToAuthor: t.String({ minLength: 1 }),
	commentsToEditor: t.Optional(t.String()),
	recommendation: ReviewRecommendationSchema,
});
export type SubmitReviewBody = typeof SubmitReviewBody.static;

export const RecordEditorialDecisionBody = t.Object({
	apcAmountCents: t.Optional(t.Integer({ minimum: 0 })),
	apcCurrency: t.Optional(t.String({ maxLength: 3, minLength: 3 })),
	apcDueDays: t.Optional(t.Integer({ maximum: 365, minimum: 1 })),
	apcWaiverCents: t.Optional(t.Integer({ minimum: 0 })),
	chargeApc: t.Optional(t.Boolean()),
	decisionNotes: t.Optional(t.String()),
	editorInChiefId: t.Optional(t.String()),
	managingEditorId: t.Optional(t.String()),
	status: t.Union([
		t.Literal("in_review"),
		t.Literal("revisions_required"),
		t.Literal("approved"),
		t.Literal("rejected"),
		t.Literal("published"),
	]),
	targetIssue: t.Optional(t.String()),
	targetVolume: t.Optional(t.String()),
	targetYear: t.Optional(t.Integer({ minimum: 2000 })),
});
export type RecordEditorialDecisionBody = typeof RecordEditorialDecisionBody.static;

export const IssueOfficialDocumentBody = t.Object({
	amountCents: t.Optional(t.Integer({ minimum: 0 })),
	currency: t.Optional(t.String({ maxLength: 3, minLength: 3 })),
	dueDays: t.Optional(t.Integer({ maximum: 365, minimum: 1 })),
	editorInChiefId: t.Optional(t.String()),
	isRevision: t.Optional(t.Boolean()),
	managingEditorId: t.Optional(t.String()),
	newSequence: t.Optional(t.Boolean()),
	targetIssue: t.Optional(t.String()),
	targetVolume: t.Optional(t.String()),
	targetYear: t.Optional(t.Integer({ minimum: 2000 })),
	type: OfficialDocumentTypeSchema,
	waiverCents: t.Optional(t.Integer({ minimum: 0 })),
});
export type IssueOfficialDocumentBody = typeof IssueOfficialDocumentBody.static;
