import { t } from "elysia";
import { ArticlePlain, IssuePlain } from "sql/typebox";

const nullable = <T extends ReturnType<typeof t.String>>(schema: T) => t.Optional(t.Nullable(schema));
const url = t.String({ format: "uri", maxLength: 2048, pattern: "^https?://[^\\s]+$" });
const nonEmptyText = (maxLength: number) => t.String({ maxLength, minLength: 1, pattern: "\\S" });
const isoDateTime = t.String({ format: "date-time" });

export const ArticleSectionSchema = t.Union([
	t.Literal("EDITORIAL"),
	t.Literal("ARTICLES"),
	t.Literal("INTERVIEWS"),
	t.Literal("TRANSLATIONS"),
	t.Literal("REVIEWS"),
]);
export type ArticleSection = typeof ArticleSectionSchema.static;

export const ARTICLE_SECTION_ORDER: Record<ArticleSection, number> = {
	ARTICLES: 1,
	EDITORIAL: 0,
	INTERVIEWS: 2,
	REVIEWS: 4,
	TRANSLATIONS: 3,
};

export const IssueFields = t.Object(
	{
		coverUrl: nullable(url),
		description: nullable(t.String({ maxLength: 10000 })),
		isCurrent: t.Optional(t.Boolean()),
		issueLabel: nonEmptyText(100),
		number: t.Integer({ minimum: 1 }),
		publishedAt: nullable(isoDateTime),
		subtitle: nullable(t.String({ maxLength: 500 })),
		title: nonEmptyText(300),
		volume: t.Integer({ minimum: 1 }),
		year: t.Integer({ minimum: 1900 }),
	},
	{ additionalProperties: false },
);

export const CreateIssueBody = t.Object(
	{
		...IssueFields.properties,
	},
	{ additionalProperties: false },
);
export type CreateIssueBody = typeof CreateIssueBody.static;

export const UpdateIssueBody = t.Object(
	{
		...t.Partial(IssueFields).properties,
	},
	{ additionalProperties: false },
);
export type UpdateIssueBody = typeof UpdateIssueBody.static;

export const ArticleFields = t.Object(
	{
		abstract: nullable(t.String({ maxLength: 20000 })),
		authors: t.Array(nonEmptyText(200), { minItems: 1 }),
		doi: nullable(nonEmptyText(255)),
		fullText: nullable(t.String({ maxLength: 500000 })),
		keywords: t.Optional(t.Array(nonEmptyText(100))),
		pages: nullable(nonEmptyText(50)),
		pdfUrl: nullable(url),
		position: t.Optional(t.Integer({ minimum: 0 })),
		publishedAt: nullable(isoDateTime),
		section: t.Optional(ArticleSectionSchema),
		title: nonEmptyText(500),
	},
	{ additionalProperties: false },
);

export const CreateArticleBody = t.Object(
	{
		...ArticleFields.properties,
	},
	{ additionalProperties: false },
);
export type CreateArticleBody = typeof CreateArticleBody.static;

export const UpdateArticleBody = t.Object(
	{
		...t.Partial(ArticleFields).properties,
	},
	{ additionalProperties: false },
);
export type UpdateArticleBody = typeof UpdateArticleBody.static;

export const IssueSummaryReturn = t.Object({
	articleCount: t.Integer(),
	coverUrl: t.Nullable(t.String()),
	createdAt: t.String(),
	description: t.Nullable(t.String()),
	id: IssuePlain.properties.id,
	isCurrent: t.Boolean(),
	issueLabel: t.String(),
	number: t.Integer(),
	publishedAt: t.Nullable(t.String()),
	subtitle: t.Nullable(t.String()),
	title: t.String(),
	updatedAt: t.String(),
	volume: t.Integer(),
	year: t.Integer(),
});
export type IssueSummaryReturn = typeof IssueSummaryReturn.static;

export const ArticleSummaryReturn = t.Object({
	authors: t.Array(t.String()),
	doi: t.Nullable(t.String()),
	id: ArticlePlain.properties.id,
	issueId: t.String(),
	pages: t.Nullable(t.String()),
	pdfUrl: t.Nullable(t.String()),
	position: t.Integer(),
	publishedAt: t.Nullable(t.String()),
	section: ArticleSectionSchema,
	title: t.String(),
	views: t.Integer(),
});
export type ArticleSummaryReturn = typeof ArticleSummaryReturn.static;

export const IssueParentSummaryReturn = t.Object({
	id: IssuePlain.properties.id,
	issueLabel: t.String(),
	number: t.Integer(),
	title: t.String(),
	volume: t.Integer(),
	year: t.Integer(),
});

export const ArticleDetailReturn = t.Object({
	...ArticleSummaryReturn.properties,
	abstract: t.Nullable(t.String()),
	createdAt: t.String(),
	fullText: t.Nullable(t.String()),
	issue: IssueParentSummaryReturn,
	keywords: t.Array(t.String()),
	updatedAt: t.String(),
});
export type ArticleDetailReturn = typeof ArticleDetailReturn.static;

export const IssueDetailReturn = t.Object({
	...IssueSummaryReturn.properties,
	articles: t.Array(ArticleSummaryReturn),
});
export type IssueDetailReturn = typeof IssueDetailReturn.static;

export const IssueError = t.Object({ error: t.String() });
export type IssueError = typeof IssueError.static;
