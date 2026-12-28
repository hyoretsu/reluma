import Elysia, { t } from "elysia";
import { auth } from "@/shared/infra/betterAuth";
import { GlobalPlugin } from "@/shared/infra/elysia/global";
import type { DatabaseClient } from "@/shared/infra/sql";
import { createPrismaUnitOfWork } from "@/shared/repositories/prisma";
import {
	ArticleDetailReturn,
	CreateArticleBody,
	CreateIssueBody,
	IssueDetailReturn,
	IssueError,
	IssueSummaryReturn,
	UpdateArticleBody,
	UpdateIssueBody,
} from "../../dtos";
import { GetPublicIssues } from "../../useCases/GetPublicIssues";
import { ManageArticles } from "../../useCases/ManageArticles";
import { DraftCannotBeCurrentError, ManageIssues } from "../../useCases/ManageIssues";

function findUniqueConstraint(error: unknown): string | undefined {
	if (!error || typeof error !== "object") return undefined;
	if ("constraint" in error && typeof error.constraint === "string") return error.constraint;
	if ("message" in error && typeof error.message === "string") {
		if (error.message.includes("Issue_number_key")) return "Issue_number_key";
		if (error.message.includes("Article_doi_key")) return "Article_doi_key";
	}
	if ("cause" in error) {
		const c = findUniqueConstraint(error.cause);
		if (c) return c;
	}
	if ("meta" in error) {
		const m = findUniqueConstraint(error.meta);
		if (m) return m;
	}
	if ("driverAdapterError" in error) {
		const d = findUniqueConstraint(error.driverAdapterError);
		if (d) return d;
	}
	return undefined;
}

function isUniqueViolation(error: unknown): boolean {
	if (!error || typeof error !== "object") return false;
	if ("code" in error && (error.code === "23505" || error.code === "P2002")) return true;
	if ("originalCode" in error && error.originalCode === "23505") return true;
	if ("kind" in error && error.kind === "UniqueConstraintViolation") return true;
	return (
		("cause" in error && isUniqueViolation(error.cause)) ||
		("meta" in error && isUniqueViolation(error.meta)) ||
		("driverAdapterError" in error && isUniqueViolation(error.driverAdapterError))
	);
}

function parseIssueNumber(raw: string): number | undefined {
	if (!/^[1-9]\d*$/.test(raw)) return undefined;
	const n = Number(raw);
	return Number.isSafeInteger(n) && n > 0 ? n : undefined;
}

async function requireEditorialRole(
	request: Request,
	db: DatabaseClient,
): Promise<{ ok: true } | { ok: false; code: 401 | 403; error: string }> {
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session) return { code: 401, error: "UNAUTHENTICATED", ok: false };
	const user = await db.orm.public.User.where({ id: session.user.id }).select("role").first();
	if (user?.role !== "admin" && user?.role !== "editor") {
		return { code: 403, error: "FORBIDDEN", ok: false };
	}
	return { ok: true };
}

const publicErrors = {
	404: IssueError,
	422: IssueError,
};

const adminErrors = {
	401: IssueError,
	403: IssueError,
	404: IssueError,
	409: IssueError,
	422: IssueError,
};

const keyParams = t.Object({ key: t.String() });
const articleParams = t.Object({ articleId: t.String(), key: t.String() });

export const IssueController = new Elysia({ detail: { tags: ["Issues"] }, prefix: "/issues" })
	.use(GlobalPlugin)
	.onError(({ code, error, path, status }) => {
		if (error instanceof DraftCannotBeCurrentError) {
			return status(422, { error: "CANNOT_SET_DRAFT_AS_CURRENT" });
		}
		if (code === "VALIDATION") {
			const isArticlePath = path.includes("/articles");
			return status(422, { error: isArticlePath ? "INVALID_ARTICLE" : "INVALID_ISSUE" });
		}
		if (isUniqueViolation(error)) {
			const constraint = findUniqueConstraint(error);
			if (constraint?.includes("Article_doi_key") || path.includes("/articles")) {
				return status(409, { error: "DUPLICATE_ARTICLE_DOI" });
			}
			return status(409, { error: "DUPLICATE_ISSUE_NUMBER" });
		}
	})
	// Public read endpoints
	.get("", async ({ db }) => await new GetPublicIssues(createPrismaUnitOfWork(db)).list(), {
		response: { 200: t.Array(IssueSummaryReturn) },
	})
	.get(
		"/current",
		async ({ db, status }) => {
			const issue = await new GetPublicIssues(createPrismaUnitOfWork(db)).current();
			return issue ?? status(404, { error: "ISSUE_NOT_FOUND" });
		},
		{ response: { 200: IssueDetailReturn, 404: IssueError } },
	)
	// Admin read endpoints (registered before /:key so they match first)
	.get(
		"/admin",
		async ({ db, request, status }) => {
			const guard = await requireEditorialRole(request, db);
			if (!guard.ok) return status(guard.code, { error: guard.error });
			return new ManageIssues(createPrismaUnitOfWork(db)).listAll();
		},
		{ response: { 200: t.Array(IssueSummaryReturn), ...adminErrors } },
	)
	.get(
		"/admin/:key",
		async ({ db, params, request, status }) => {
			const guard = await requireEditorialRole(request, db);
			if (!guard.ok) return status(guard.code, { error: guard.error });
			const issue = await new ManageIssues(createPrismaUnitOfWork(db)).findById(params.key);
			return issue ?? status(404, { error: "ISSUE_NOT_FOUND" });
		},
		{ params: keyParams, response: { 200: IssueDetailReturn, ...adminErrors } },
	)
	// Public issue detail by number
	.get(
		"/:key",
		async ({ db, params, status }) => {
			const number = parseIssueNumber(params.key);
			if (!number) return status(422, { error: "INVALID_ISSUE" });
			const issue = await new GetPublicIssues(createPrismaUnitOfWork(db)).byNumber(number);
			return issue ?? status(404, { error: "ISSUE_NOT_FOUND" });
		},
		{ params: keyParams, response: { 200: IssueDetailReturn, ...publicErrors } },
	)
	// Public article detail by issue number + article id
	.get(
		"/:key/articles/:articleId",
		async ({ db, params, status }) => {
			const number = parseIssueNumber(params.key);
			if (!number) return status(422, { error: "INVALID_ISSUE" });
			const article = await new GetPublicIssues(createPrismaUnitOfWork(db)).articleByNumberAndId(
				number,
				params.articleId,
			);
			return article ?? status(404, { error: "ARTICLE_NOT_FOUND" });
		},
		{ params: articleParams, response: { 200: ArticleDetailReturn, ...publicErrors } },
	)
	// Admin mutation endpoints (issues)
	.post(
		"",
		async ({ body, db, request, status }) => {
			const guard = await requireEditorialRole(request, db);
			if (!guard.ok) return status(guard.code, { error: guard.error });
			return new ManageIssues(createPrismaUnitOfWork(db)).create(body);
		},
		{ body: CreateIssueBody, response: { 200: IssueDetailReturn, ...adminErrors } },
	)
	.patch(
		"/:key",
		async ({ body, db, params, request, status }) => {
			const guard = await requireEditorialRole(request, db);
			if (!guard.ok) return status(guard.code, { error: guard.error });
			const issue = await new ManageIssues(createPrismaUnitOfWork(db)).update(params.key, body);
			return issue ?? status(404, { error: "ISSUE_NOT_FOUND" });
		},
		{ body: UpdateIssueBody, params: keyParams, response: { 200: IssueDetailReturn, ...adminErrors } },
	)
	.delete(
		"/:key",
		async ({ db, params, request, status }) => {
			const guard = await requireEditorialRole(request, db);
			if (!guard.ok) return status(guard.code, { error: guard.error });
			const deleted = await new ManageIssues(createPrismaUnitOfWork(db)).delete(params.key);
			return deleted ?? status(404, { error: "ISSUE_NOT_FOUND" });
		},
		{ params: keyParams, response: { 200: t.Object({ id: t.String() }), ...adminErrors } },
	)
	// Admin article endpoints under /admin/:key/articles/:articleId
	.post(
		"/:key/articles",
		async ({ body, db, params, request, status }) => {
			const guard = await requireEditorialRole(request, db);
			if (!guard.ok) return status(guard.code, { error: guard.error });
			const article = await new ManageArticles(createPrismaUnitOfWork(db)).create(params.key, body);
			return article ?? status(404, { error: "ISSUE_NOT_FOUND" });
		},
		{
			body: CreateArticleBody,
			params: keyParams,
			response: { 200: ArticleDetailReturn, ...adminErrors },
		},
	)
	.patch(
		"/:key/articles/:articleId",
		async ({ body, db, params, request, status }) => {
			const guard = await requireEditorialRole(request, db);
			if (!guard.ok) return status(guard.code, { error: guard.error });
			const article = await new ManageArticles(createPrismaUnitOfWork(db)).update(
				params.key,
				params.articleId,
				body,
			);
			return article ?? status(404, { error: "ARTICLE_NOT_FOUND" });
		},
		{
			body: UpdateArticleBody,
			params: articleParams,
			response: { 200: ArticleDetailReturn, ...adminErrors },
		},
	)
	.delete(
		"/:key/articles/:articleId",
		async ({ db, params, request, status }) => {
			const guard = await requireEditorialRole(request, db);
			if (!guard.ok) return status(guard.code, { error: guard.error });
			const deleted = await new ManageArticles(createPrismaUnitOfWork(db)).delete(
				params.key,
				params.articleId,
			);
			return deleted ?? status(404, { error: "ARTICLE_NOT_FOUND" });
		},
		{ params: articleParams, response: { 200: t.Object({ id: t.String() }), ...adminErrors } },
	);
