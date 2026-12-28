import type { TxClient } from "@/shared/repositories/UnitOfWork";
import type { NewsAuthorReturn, NewsStatus } from "../dtos";

export interface NewsRecord {
	author: NewsAuthorReturn | null;
	authorId: string | null;
	body: string;
	createdAt: Date;
	featured: boolean;
	id: string;
	number: number;
	pinned: boolean;
	publishedAt: Date | null;
	slug: string | null;
	status: NewsStatus;
	summary: string | null;
	title: string;
	updatedAt: Date;
}

export interface PaginatedNewsRecords {
	items: NewsRecord[];
	pages: number;
	total: number;
}

export interface CreateNewsRecordInput {
	authorId: string;
	body: string;
	featured?: boolean;
	number: number;
	pinned?: boolean;
	publishedAt: Date | null;
	slug?: string | null;
	status: NewsStatus;
	summary?: string | null;
	title: string;
}

export interface UpdateNewsRecordInput {
	body?: string;
	featured?: boolean;
	pinned?: boolean;
	publishedAt?: Date | null;
	slug?: string | null;
	status?: NewsStatus;
	summary?: string | null;
	title?: string;
}

export class NewsRepository {
	constructor(private readonly db: TxClient) {}

	private async attachAuthors<
		Row extends {
			authorId: string | null;
			body: string;
			createdAt: Date;
			featured: boolean;
			id: string;
			number: number;
			pinned: boolean;
			publishedAt: Date | null;
			slug: string | null;
			status: string;
			summary: string | null;
			title: string;
			updatedAt: Date;
		},
	>(rows: Row[]): Promise<NewsRecord[]> {
		const authorIds = [
			...new Set(rows.map(row => row.authorId).filter((id): id is string => Boolean(id))),
		];
		const authors = new Map<string, NewsAuthorReturn>();
		if (authorIds.length > 0) {
			const users = await this.db.orm.public.User.where(user => user.id.in(authorIds))
				.select("id", "name")
				.all();
			for (const user of users) authors.set(user.id, { id: user.id, name: user.name });
		}
		return rows.map(row => ({
			...row,
			author: row.authorId ? (authors.get(row.authorId) ?? null) : null,
			status: row.status as NewsStatus,
		}));
	}

	async listPublished({
		featured,
		limit,
		page,
	}: {
		featured?: boolean;
		limit: number;
		page: number;
	}): Promise<PaginatedNewsRecords> {
		let query = this.db.orm.public.News.where({ status: "published" });
		if (featured !== undefined) query = query.where({ featured });

		const rows = await query.orderBy([row => row.publishedAt.desc(), row => row.number.desc()]).all();
		const sorted = [...rows].sort((a, b) => Number(b.pinned) - Number(a.pinned));
		const total = sorted.length;
		const offset = (page - 1) * limit;
		const pageRows = sorted.slice(offset, offset + limit);

		const items = await this.attachAuthors(pageRows);
		return { items, pages: Math.max(1, Math.ceil(total / limit)), total };
	}

	async findPublishedByNumber(number: number): Promise<NewsRecord | undefined> {
		const row = await this.db.orm.public.News.where({ number, status: "published" }).first();
		if (!row) return undefined;
		const [record] = await this.attachAuthors([row]);
		return record;
	}

	async listAdmin({
		limit,
		page,
		status,
	}: {
		limit: number;
		page: number;
		status?: NewsStatus;
	}): Promise<PaginatedNewsRecords> {
		const query = status ? this.db.orm.public.News.where({ status }) : this.db.orm.public.News;

		const rows = await query.orderBy([row => row.createdAt.desc(), row => row.number.desc()]).all();
		const sorted = [...rows].sort((a, b) => Number(b.pinned) - Number(a.pinned));
		const total = sorted.length;
		const offset = (page - 1) * limit;
		const pageRows = sorted.slice(offset, offset + limit);

		const items = await this.attachAuthors(pageRows);
		return { items, pages: Math.max(1, Math.ceil(total / limit)), total };
	}

	async findById(id: string): Promise<NewsRecord | undefined> {
		const row = await this.db.orm.public.News.where({ id }).first();
		if (!row) return undefined;
		const [record] = await this.attachAuthors([row]);
		return record;
	}

	async nextNumber(): Promise<number> {
		const latest = await this.db.orm.public.News.orderBy(row => row.number.desc())
			.select("number")
			.first();
		return (latest?.number ?? 0) + 1;
	}

	async create(data: CreateNewsRecordInput): Promise<NewsRecord> {
		const row = await this.db.orm.public.News.create({
			authorId: data.authorId,
			body: data.body,
			featured: data.featured ?? false,
			id: crypto.randomUUID(),
			number: data.number,
			pinned: data.pinned ?? false,
			publishedAt: data.publishedAt,
			slug: data.slug ?? null,
			status: data.status,
			summary: data.summary ?? null,
			title: data.title,
			updatedAt: new Date(),
		});
		const [record] = await this.attachAuthors([row]);
		return record!;
	}

	async update(id: string, data: UpdateNewsRecordInput): Promise<NewsRecord | undefined> {
		const row = await this.db.orm.public.News.where({ id }).update({
			...data,
			updatedAt: new Date(),
		});
		if (!row) return undefined;
		const [record] = await this.attachAuthors([row]);
		return record;
	}

	async delete(id: string): Promise<{ id: string } | undefined> {
		const row = await this.db.orm.public.News.where({ id }).delete();
		return row ? { id: row.id } : undefined;
	}
}
