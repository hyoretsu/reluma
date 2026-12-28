import { queryRaw } from "@/shared/infra/sql";
import type { TxClient } from "@/shared/repositories/UnitOfWork";
import type { ArticleSection } from "../dtos";

export interface ArticleCreateInput {
	abstract?: string | null;
	authors: string[];
	doi?: string | null;
	fullText?: string | null;
	issueId: string;
	keywords?: string[];
	pages?: string | null;
	pdfUrl?: string | null;
	position?: number;
	publishedAt?: Date | null;
	section?: ArticleSection;
	title: string;
}

export interface ArticleUpdateInput {
	abstract?: string | null;
	authors?: string[];
	doi?: string | null;
	fullText?: string | null;
	keywords?: string[];
	pages?: string | null;
	pdfUrl?: string | null;
	position?: number;
	publishedAt?: Date | null;
	section?: ArticleSection;
	title?: string;
}

export interface ArticleRow {
	abstract: string | null;
	authors: readonly string[];
	createdAt: Date;
	doi: string | null;
	fullText: string | null;
	id: string;
	issueId: string;
	keywords: readonly string[];
	pages: string | null;
	pdfUrl: string | null;
	position: number;
	publishedAt: Date | null;
	section: string;
	title: string;
	updatedAt: Date;
	views: number;
}

export class ArticleRepository {
	constructor(private readonly db: TxClient) {}

	async listByIssueId(issueId: string) {
		return this.db.orm.public.Article.where({ issueId })
			.orderBy(article => article.position.asc())
			.all();
	}

	async findByIdAndIssueId(id: string, issueId: string) {
		return (await this.db.orm.public.Article.where({ id, issueId }).first()) ?? undefined;
	}

	async incrementViewsAndReturn(id: string, issueId: string): Promise<ArticleRow | undefined> {
		const rows = await queryRaw<ArticleRow>(
			'UPDATE "public"."Article" SET "views" = "views" + 1 WHERE "id" = $1 AND "issueId" = $2 RETURNING *',
			[id, issueId],
		);
		return rows[0];
	}

	create(data: ArticleCreateInput) {
		return this.db.orm.public.Article.create({
			...data,
			id: crypto.randomUUID(),
			keywords: data.keywords ?? [],
			position: data.position ?? 0,
			section: data.section ?? "ARTICLES",
			updatedAt: new Date(),
			views: 0,
		});
	}

	async update(id: string, issueId: string, data: ArticleUpdateInput) {
		return (
			(await this.db.orm.public.Article.where({ id, issueId }).update({
				...data,
				updatedAt: new Date(),
			})) ?? undefined
		);
	}

	async delete(id: string, issueId: string) {
		return (await this.db.orm.public.Article.where({ id, issueId }).delete()) ?? undefined;
	}
}
