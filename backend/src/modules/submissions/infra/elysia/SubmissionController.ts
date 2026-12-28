import Elysia, { t } from "elysia";
import { isEditorialRole } from "@/modules/users/roles";
import { auth } from "@/shared/infra/betterAuth";
import { GlobalPlugin } from "@/shared/infra/elysia/global";
import { createPrismaUnitOfWork } from "@/shared/repositories/prisma";
import {
	AssignReviewerBody,
	CreateSubmissionBody,
	IssueOfficialDocumentBody,
	ListAdminSubmissionsQuery,
	ListMySubmissionsQuery,
	OfficialDocumentReturn,
	RecordEditorialDecisionBody,
	ReviewAssignmentReturn,
	SubmissionDetailReturn,
	SubmissionError,
	SubmissionFileReturn,
	SubmissionFileRoleSchema,
	SubmissionListReturn,
	SubmissionSummaryReturn,
	SubmitReviewBody,
} from "../../dtos";
import { SubmissionDomainError } from "../../errors";
import { ManageSubmissions } from "../../useCases/ManageSubmissions";

const commonErrors = {
	401: SubmissionError,
	403: SubmissionError,
	404: SubmissionError,
	409: SubmissionError,
	422: SubmissionError,
};

const paramsId = t.Object({ id: t.String() });
const paramsFile = t.Object({ fileId: t.String(), id: t.String() });
const paramsDocument = t.Object({ documentId: t.String(), id: t.String() });
const paramsAssignment = t.Object({ assignmentId: t.String() });

const AssignedReviewItem = t.Object({
	assignment: ReviewAssignmentReturn,
	submission: SubmissionSummaryReturn,
});

export const SubmissionController = new Elysia({
	detail: { tags: ["Submissions"] },
	prefix: "/submissions",
})
	.use(GlobalPlugin)
	.onError(({ code, error, status }) => {
		if (error instanceof SubmissionDomainError) {
			return status(error.httpStatus as 401 | 403 | 404 | 409 | 422, { error: error.code });
		}
		if (code === "VALIDATION") return status(422, { error: "INVALID_SUBMISSION" });
	})
	.resolve(async ({ db, request, status }) => {
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session) return status(401, { error: "UNAUTHENTICATED" });
		const user = await db.orm.public.User.where({ id: session.user.id }).select("id", "role").first();
		if (!user) return status(401, { error: "UNAUTHENTICATED" });
		return {
			submissions: new ManageSubmissions(createPrismaUnitOfWork(db)),
			userId: user.id,
			userRole: user.role,
		};
	})
	.post("/", ({ body, submissions, userId, userRole }) => submissions.create(userId, userRole, body), {
		body: CreateSubmissionBody,
		response: { 200: SubmissionDetailReturn, ...commonErrors },
	})
	.get(
		"/mine",
		({ query, submissions, userId }) =>
			submissions.listMine(userId, {
				limit: Math.min(100, query.limit ?? 20),
				page: query.page ?? 1,
				status: query.status,
			}),
		{
			query: ListMySubmissionsQuery,
			response: { 200: SubmissionListReturn, ...commonErrors },
		},
	)
	.get("/reviews/assigned", ({ submissions, userId }) => submissions.listAssignedReviews(userId), {
		response: { 200: t.Array(AssignedReviewItem), ...commonErrors },
	})
	.post(
		"/reviews/:assignmentId",
		({ body, params, submissions, userId }) =>
			submissions.submitReview(params.assignmentId, userId, body),
		{
			body: SubmitReviewBody,
			params: paramsAssignment,
			response: { 200: ReviewAssignmentReturn, ...commonErrors },
		},
	)
	.get(
		"/admin",
		({ query, status, submissions, userRole }) => {
			if (!isEditorialRole(userRole)) return status(403, { error: "FORBIDDEN" });
			return submissions.listAdmin({
				limit: Math.min(100, query.limit ?? 20),
				page: query.page ?? 1,
				search: query.search,
				section: query.section,
				status: query.status,
				view: query.view,
			});
		},
		{
			query: ListAdminSubmissionsQuery,
			response: { 200: SubmissionListReturn, ...commonErrors },
		},
	)
	.post(
		"/admin/:id/reviewers",
		({ body, params, status, submissions, userId, userRole }) => {
			if (!isEditorialRole(userRole)) return status(403, { error: "FORBIDDEN" });
			return submissions.assignReviewer(params.id, userId, body);
		},
		{
			body: AssignReviewerBody,
			params: paramsId,
			response: { 200: ReviewAssignmentReturn, ...commonErrors },
		},
	)
	.patch(
		"/admin/:id/decision",
		({ body, params, status, submissions, userId, userRole }) => {
			if (!isEditorialRole(userRole)) return status(403, { error: "FORBIDDEN" });
			return submissions.recordDecision(params.id, userId, userRole, body);
		},
		{
			body: RecordEditorialDecisionBody,
			params: paramsId,
			response: { 200: SubmissionDetailReturn, ...commonErrors },
		},
	)
	.post(
		"/admin/:id/documents",
		({ body, params, status, submissions, userId, userRole }) => {
			if (!isEditorialRole(userRole)) return status(403, { error: "FORBIDDEN" });
			return submissions.issueDocument(params.id, userId, body);
		},
		{
			body: IssueOfficialDocumentBody,
			params: paramsId,
			response: { 200: OfficialDocumentReturn, ...commonErrors },
		},
	)
	.get(
		"/:id",
		({ params, submissions, userId, userRole }) => submissions.getDetail(params.id, userId, userRole),
		{
			params: paramsId,
			response: { 200: SubmissionDetailReturn, ...commonErrors },
		},
	)
	.post(
		"/:id/files",
		({ body, params, submissions, userId, userRole }) =>
			submissions.uploadFile(params.id, userId, userRole, body.role, body.file),
		{
			body: t.Object({
				file: t.File(),
				role: SubmissionFileRoleSchema,
			}),
			params: paramsId,
			response: { 200: SubmissionFileReturn, ...commonErrors },
		},
	)
	.get(
		"/:id/files/:fileId",
		async ({ params, submissions, userId, userRole }) => {
			const file = await submissions.downloadFile(params.id, params.fileId, userId, userRole);
			return new Response(new Uint8Array(file.content), {
				headers: {
					"Content-Disposition": `attachment; filename="${file.originalName.replaceAll('"', "")}"`,
					"Content-Type": file.mimeType,
				},
			});
		},
		{
			params: paramsFile,
		},
	)
	.post(
		"/:id/revisions",
		({ body, params, submissions, userId, userRole }) =>
			submissions.submitRevision(params.id, userId, userRole, body.file),
		{
			body: t.Object({
				file: t.File(),
			}),
			params: paramsId,
			response: { 200: SubmissionDetailReturn, ...commonErrors },
		},
	)
	.get(
		"/:id/documents/:documentId/pdf",
		async ({ params, submissions, userId, userRole }) => {
			const pdf = await submissions.renderDocumentPdf(params.id, params.documentId, userId, userRole);
			return new Response(new Uint8Array(pdf.buffer), {
				headers: {
					"Content-Disposition": `inline; filename="${pdf.filename}"`,
					"Content-Type": "application/pdf",
				},
			});
		},
		{
			params: paramsDocument,
		},
	);
