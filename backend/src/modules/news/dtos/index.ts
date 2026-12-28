import { t } from "elysia";
import { NewsPlain, NewsPlainInputCreate, NewsPlainInputUpdate } from "sql/typebox";
import { PaginatedResponse, PaginationQuery } from "@/shared/types/pagination";

export const NewsStatus = t.Union([t.Literal("draft"), t.Literal("published")]);
export type NewsStatus = typeof NewsStatus.static;

export const NewsAuthorReturn = t.Object({
	id: t.String(),
	name: t.String(),
});
export type NewsAuthorReturn = typeof NewsAuthorReturn.static;

export const NewsFields = t.Object(
	{
		body: t.String({ minLength: 1, pattern: "\\S" }),
		featured: t.Optional(t.Boolean()),
		pinned: t.Optional(t.Boolean()),
		publishedAt: t.Optional(t.Nullable(t.String({ format: "date-time" }))),
		slug: t.Optional(t.Nullable(t.String({ maxLength: 120, pattern: "^[a-z0-9]+(-[a-z0-9]+)*$" }))),
		status: t.Optional(NewsStatus),
		summary: t.Optional(t.Nullable(t.String({ maxLength: 1000 }))),
		title: t.String({ maxLength: 300, minLength: 1, pattern: "\\S" }),
	},
	{ additionalProperties: false },
);

export const CreateNewsBody = t.Object(
	{
		...t.Omit(NewsPlainInputCreate, ["id", "number", "authorId", "createdAt", "updatedAt"]).properties,
		...NewsFields.properties,
	},
	{ additionalProperties: false },
);
export type CreateNewsBody = typeof CreateNewsBody.static;

export const UpdateNewsBody = t.Object(
	{
		...t.Omit(NewsPlainInputUpdate, ["id", "number", "authorId", "createdAt", "updatedAt"]).properties,
		...t.Partial(NewsFields).properties,
	},
	{ additionalProperties: false },
);
export type UpdateNewsBody = typeof UpdateNewsBody.static;

export const ListPublicNewsQuery = t.Object({
	...PaginationQuery.properties,
	featured: t.Optional(t.BooleanString()),
});
export type ListPublicNewsQuery = typeof ListPublicNewsQuery.static;

export const ListAdminNewsQuery = t.Object({
	...PaginationQuery.properties,
	status: t.Optional(NewsStatus),
});
export type ListAdminNewsQuery = typeof ListAdminNewsQuery.static;

export const NewsReturn = t.Object({
	author: t.Nullable(NewsAuthorReturn),
	body: t.String(),
	createdAt: t.String(),
	featured: t.Boolean(),
	id: NewsPlain.properties.id,
	number: t.Number(),
	pinned: t.Boolean(),
	publishedAt: t.Nullable(t.String()),
	slug: t.Nullable(t.String()),
	status: NewsStatus,
	summary: t.Nullable(t.String()),
	title: t.String(),
	updatedAt: t.String(),
});
export type NewsReturn = typeof NewsReturn.static;

export const NewsListReturn = t.Object({
	...PaginatedResponse.properties,
	items: t.Array(NewsReturn),
});
export type NewsListReturn = typeof NewsListReturn.static;

export const NewsError = t.Object({ error: t.String() });
export type NewsError = typeof NewsError.static;
