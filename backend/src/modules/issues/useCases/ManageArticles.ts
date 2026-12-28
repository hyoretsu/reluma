import { cache } from "@/shared/infra/cache";
import type { KernelUnitOfWork } from "@/shared/repositories";
import type { ArticleDetailReturn, CreateArticleBody, UpdateArticleBody } from "../dtos";
import { ISSUES_PUBLIC_CACHE_SCOPE } from "./GetPublicIssues";
import { serializeArticleDetail } from "./serialize";

function parseOptionalDate(value: string | null | undefined): Date | null | undefined {
	if (value === undefined) return undefined;
	if (value === null) return null;
	return new Date(value);
}

export class ManageArticles {
	constructor(private readonly uow: KernelUnitOfWork) {}

	async create(issueId: string, data: CreateArticleBody): Promise<ArticleDetailReturn | undefined> {
		return this.uow.run(async ({ articles, issues }, afterCommit) => {
			const issue = await issues.findById(issueId);
			if (!issue) return undefined;

			const created = await articles.create({
				abstract: data.abstract ?? null,
				authors: data.authors.map(a => a.trim()),
				doi: data.doi ? data.doi.trim() : null,
				fullText: data.fullText ?? null,
				issueId,
				keywords: (data.keywords ?? []).map(k => k.trim()),
				pages: data.pages ? data.pages.trim() : null,
				pdfUrl: data.pdfUrl ?? null,
				position: data.position ?? 0,
				publishedAt: parseOptionalDate(data.publishedAt) ?? null,
				section: data.section ?? "ARTICLES",
				title: data.title.trim(),
			});

			afterCommit(async () => {
				await cache.invalidate(ISSUES_PUBLIC_CACHE_SCOPE);
			});

			return serializeArticleDetail(created, issue);
		});
	}

	async update(
		issueId: string,
		articleId: string,
		data: UpdateArticleBody,
	): Promise<ArticleDetailReturn | undefined> {
		return this.uow.run(async ({ articles, issues }, afterCommit) => {
			const issue = await issues.findById(issueId);
			if (!issue) return undefined;

			const updated = await articles.update(articleId, issueId, {
				...(data.abstract !== undefined ? { abstract: data.abstract } : {}),
				...(data.authors !== undefined ? { authors: data.authors.map(a => a.trim()) } : {}),
				...(data.doi !== undefined ? { doi: data.doi ? data.doi.trim() : null } : {}),
				...(data.fullText !== undefined ? { fullText: data.fullText } : {}),
				...(data.keywords !== undefined ? { keywords: data.keywords.map(k => k.trim()) } : {}),
				...(data.pages !== undefined ? { pages: data.pages ? data.pages.trim() : null } : {}),
				...(data.pdfUrl !== undefined ? { pdfUrl: data.pdfUrl } : {}),
				...(data.position !== undefined ? { position: data.position } : {}),
				...(data.publishedAt !== undefined
					? { publishedAt: parseOptionalDate(data.publishedAt) }
					: {}),
				...(data.section !== undefined ? { section: data.section } : {}),
				...(data.title !== undefined ? { title: data.title.trim() } : {}),
			});
			if (!updated) return undefined;

			afterCommit(async () => {
				await cache.invalidate(ISSUES_PUBLIC_CACHE_SCOPE);
			});

			return serializeArticleDetail(updated, issue);
		});
	}

	async delete(issueId: string, articleId: string): Promise<{ id: string } | undefined> {
		return this.uow.run(async ({ articles }, afterCommit) => {
			const deleted = await articles.delete(articleId, issueId);
			if (!deleted) return undefined;
			afterCommit(async () => {
				await cache.invalidate(ISSUES_PUBLIC_CACHE_SCOPE);
			});
			return { id: deleted.id };
		});
	}
}
