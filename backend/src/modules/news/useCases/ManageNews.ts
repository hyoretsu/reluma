import { cache } from "@/shared/infra/cache";
import type { KernelUnitOfWork } from "@/shared/repositories";
import type { CreateNewsBody, NewsListReturn, NewsReturn, NewsStatus, UpdateNewsBody } from "../dtos";
import type { NewsRecord } from "../repositories/NewsRepository";

const NEWS_CACHE_SCOPE = "news";

function serializeNews(row: NewsRecord): NewsReturn {
	return {
		author: row.author,
		body: row.body,
		createdAt: row.createdAt.toISOString(),
		featured: row.featured,
		id: row.id,
		number: row.number,
		pinned: row.pinned,
		publishedAt: row.publishedAt?.toISOString() ?? null,
		slug: row.slug,
		status: row.status,
		summary: row.summary,
		title: row.title,
		updatedAt: row.updatedAt.toISOString(),
	};
}

export class ManageNews {
	constructor(private readonly uow: KernelUnitOfWork) {}

	listPublished({
		featured,
		limit = 20,
		page = 1,
	}: {
		featured?: boolean;
		limit?: number;
		page?: number;
	}): Promise<NewsListReturn> {
		const safePage = Math.max(1, Math.trunc(page));
		const safeLimit = Math.min(100, Math.max(1, Math.trunc(limit)));
		const cacheKey = `published:p=${safePage}:l=${safeLimit}:f=${featured ?? "any"}`;
		return cache.read(NEWS_CACHE_SCOPE, cacheKey, async () => {
			const result = await this.uow.repos.news.listPublished({
				featured,
				limit: safeLimit,
				page: safePage,
			});
			return {
				items: result.items.map(serializeNews),
				pages: result.pages,
				total: result.total,
			};
		});
	}

	findPublishedByNumber(number: number): Promise<NewsReturn | null> {
		return cache.read(NEWS_CACHE_SCOPE, `number:${number}`, async () => {
			const row = await this.uow.repos.news.findPublishedByNumber(number);
			return row ? serializeNews(row) : null;
		});
	}

	async listAdmin({
		limit = 20,
		page = 1,
		status,
	}: {
		limit?: number;
		page?: number;
		status?: NewsStatus;
	}): Promise<NewsListReturn> {
		const safePage = Math.max(1, Math.trunc(page));
		const safeLimit = Math.min(100, Math.max(1, Math.trunc(limit)));
		const result = await this.uow.repos.news.listAdmin({
			limit: safeLimit,
			page: safePage,
			status,
		});
		return {
			items: result.items.map(serializeNews),
			pages: result.pages,
			total: result.total,
		};
	}

	async findById(id: string): Promise<NewsReturn | undefined> {
		const row = await this.uow.repos.news.findById(id);
		return row ? serializeNews(row) : undefined;
	}

	create(authorId: string, data: CreateNewsBody): Promise<NewsReturn> {
		return this.uow.run(async ({ news }, afterCommit) => {
			const status: NewsStatus = data.status ?? "draft";
			const publishedAt =
				data.publishedAt !== undefined
					? data.publishedAt === null
						? null
						: new Date(data.publishedAt)
					: status === "published"
						? new Date()
						: null;
			const number = await news.nextNumber();
			const created = await news.create({
				authorId,
				body: data.body,
				featured: data.featured,
				number,
				pinned: data.pinned,
				publishedAt,
				slug: data.slug,
				status,
				summary: data.summary,
				title: data.title,
			});
			afterCommit(() => cache.invalidate(NEWS_CACHE_SCOPE));
			return serializeNews(created);
		});
	}

	update(id: string, data: UpdateNewsBody): Promise<NewsReturn | undefined> {
		return this.uow.run(async ({ news }, afterCommit) => {
			const existing = await news.findById(id);
			if (!existing) return undefined;

			let publishedAt: Date | null | undefined;
			if (data.publishedAt !== undefined) {
				publishedAt = data.publishedAt === null ? null : new Date(data.publishedAt);
			} else if (
				data.status === "published" &&
				existing.status !== "published" &&
				!existing.publishedAt
			) {
				publishedAt = new Date();
			}

			const updated = await news.update(id, {
				...(data.body !== undefined ? { body: data.body } : {}),
				...(data.featured !== undefined ? { featured: data.featured } : {}),
				...(data.pinned !== undefined ? { pinned: data.pinned } : {}),
				...(publishedAt !== undefined ? { publishedAt } : {}),
				...(data.slug !== undefined ? { slug: data.slug } : {}),
				...(data.status !== undefined ? { status: data.status } : {}),
				...(data.summary !== undefined ? { summary: data.summary } : {}),
				...(data.title !== undefined ? { title: data.title } : {}),
			});
			if (!updated) return undefined;
			afterCommit(() => cache.invalidate(NEWS_CACHE_SCOPE));
			return serializeNews(updated);
		});
	}

	delete(id: string): Promise<{ id: string } | undefined> {
		return this.uow.run(async ({ news }, afterCommit) => {
			const deleted = await news.delete(id);
			if (!deleted) return undefined;
			afterCommit(() => cache.invalidate(NEWS_CACHE_SCOPE));
			return deleted;
		});
	}
}
