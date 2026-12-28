import Elysia, { t } from "elysia";
import { auth } from "@/shared/infra/betterAuth";
import { GlobalPlugin } from "@/shared/infra/elysia/global";
import { createPrismaUnitOfWork } from "@/shared/repositories/prisma";
import {
	CreateNewsBody,
	ListAdminNewsQuery,
	ListPublicNewsQuery,
	NewsError,
	NewsListReturn,
	NewsReturn,
	UpdateNewsBody,
} from "../../dtos";
import { ManageNews } from "../../useCases/ManageNews";

function duplicateSlug(error: unknown): boolean {
	if (!error || typeof error !== "object") return false;
	if ("code" in error && (error.code === "23505" || error.code === "P2002")) return true;
	if ("originalCode" in error && error.originalCode === "23505") return true;
	if ("kind" in error && error.kind === "UniqueConstraintViolation") return true;
	return (
		("cause" in error && duplicateSlug(error.cause)) ||
		("meta" in error && duplicateSlug(error.meta)) ||
		("driverAdapterError" in error && duplicateSlug(error.driverAdapterError))
	);
}

const adminErrors = {
	401: NewsError,
	403: NewsError,
	404: NewsError,
	409: NewsError,
	422: NewsError,
};
const paramsNumber = t.Object({ number: t.String({ pattern: "^[1-9][0-9]*$" }) });
const paramsId = t.Object({ id: t.String() });

const AdminNewsController = new Elysia({ detail: { tags: ["News"] }, prefix: "/admin" })
	.use(GlobalPlugin)
	.onError(({ code, error, status }) => {
		if (code === "VALIDATION") return status(422, { error: "INVALID_NEWS" });
		if (duplicateSlug(error)) return status(409, { error: "DUPLICATE_NEWS_SLUG" });
	})
	.resolve(async ({ request, db, status }) => {
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session) return status(401, { error: "UNAUTHENTICATED" });
		const user = await db.orm.public.User.where({ id: session.user.id }).select("role").first();
		if (user?.role !== "admin") return status(403, { error: "FORBIDDEN" });
		return { news: new ManageNews(createPrismaUnitOfWork(db)), userId: session.user.id };
	})
	.get(
		"/",
		async ({ query, news, status }) => {
			const page = query.page ?? 1;
			const limit = query.limit ?? 20;
			if (!Number.isFinite(page) || page < 1 || !Number.isFinite(limit) || limit < 1)
				return status(422, { error: "INVALID_NEWS" });
			return news.listAdmin({
				limit: Math.min(100, limit),
				page,
				status: query.status,
			});
		},
		{ query: ListAdminNewsQuery, response: { 200: NewsListReturn, ...adminErrors } },
	)
	.get(
		"/:id",
		async ({ params, news, status }) => {
			const item = await news.findById(params.id);
			return item ? item : status(404, { error: "NEWS_NOT_FOUND" });
		},
		{ params: paramsId, response: { 200: NewsReturn, ...adminErrors } },
	)
	.post("/", async ({ body, news, userId }) => news.create(userId, body), {
		body: CreateNewsBody,
		response: { 200: NewsReturn, ...adminErrors },
	})
	.patch(
		"/:id",
		async ({ body, params, news, status }) => {
			const updated = await news.update(params.id, body);
			return updated ? updated : status(404, { error: "NEWS_NOT_FOUND" });
		},
		{
			body: UpdateNewsBody,
			params: paramsId,
			response: { 200: NewsReturn, ...adminErrors },
		},
	)
	.delete(
		"/:id",
		async ({ params, news, status }) => {
			const deleted = await news.delete(params.id);
			return deleted ? { id: deleted.id } : status(404, { error: "NEWS_NOT_FOUND" });
		},
		{ params: paramsId, response: { 200: t.Object({ id: t.String() }), ...adminErrors } },
	);

export const NewsController = new Elysia({ detail: { tags: ["News"] }, prefix: "/news" })
	.use(GlobalPlugin)
	.onError(({ code, error, status }) => {
		if (code === "VALIDATION") return status(422, { error: "INVALID_NEWS" });
		if (duplicateSlug(error)) return status(409, { error: "DUPLICATE_NEWS_SLUG" });
	})
	.use(AdminNewsController)
	.get(
		"/",
		async ({ db, query, status }) => {
			const page = query.page ?? 1;
			const limit = query.limit ?? 20;
			if (!Number.isFinite(page) || page < 1 || !Number.isFinite(limit) || limit < 1)
				return status(422, { error: "INVALID_NEWS" });
			const news = new ManageNews(createPrismaUnitOfWork(db));
			return news.listPublished({
				featured: query.featured,
				limit: Math.min(100, limit),
				page,
			});
		},
		{ query: ListPublicNewsQuery, response: { 200: NewsListReturn, 422: NewsError } },
	)
	.get(
		"/:number",
		async ({ db, params, status }) => {
			const news = new ManageNews(createPrismaUnitOfWork(db));
			const item = await news.findPublishedByNumber(Number(params.number));
			return item ? item : status(404, { error: "NEWS_NOT_FOUND" });
		},
		{ params: paramsNumber, response: { 200: NewsReturn, 404: NewsError, 422: NewsError } },
	);
