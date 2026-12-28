import { queryRaw } from "@/shared/infra/sql";
import type { TxClient } from "@/shared/repositories/UnitOfWork";

export interface IssueRow {
	coverUrl: string | null;
	createdAt: Date;
	description: string | null;
	id: string;
	issueLabel: string;
	isCurrent: boolean;
	number: number;
	publishedAt: Date | null;
	subtitle: string | null;
	title: string;
	updatedAt: Date;
	volume: number;
	year: number;
}

export interface IssueCreateInput {
	coverUrl?: string | null;
	description?: string | null;
	isCurrent?: boolean;
	issueLabel: string;
	number: number;
	publishedAt?: Date | null;
	subtitle?: string | null;
	title: string;
	volume: number;
	year: number;
}

export interface IssueUpdateInput {
	coverUrl?: string | null;
	description?: string | null;
	isCurrent?: boolean;
	issueLabel?: string;
	number?: number;
	publishedAt?: Date | null;
	subtitle?: string | null;
	title?: string;
	volume?: number;
	year?: number;
}

export class IssueRepository {
	constructor(private readonly db: TxClient) {}

	async listAll() {
		return this.db.orm.public.Issue.orderBy(issue => issue.number.desc()).all();
	}

	async listPublished() {
		return this.db.orm.public.Issue.where(issue => issue.publishedAt.isNotNull())
			.orderBy(issue => issue.number.desc())
			.all();
	}

	async findById(id: string) {
		return (await this.db.orm.public.Issue.where({ id }).first()) ?? undefined;
	}

	async findPublishedByNumber(number: number) {
		return (
			(await this.db.orm.public.Issue.where(issue => issue.number.eq(number))
				.where(issue => issue.publishedAt.isNotNull())
				.first()) ?? undefined
		);
	}

	async findCurrentPublished() {
		const flagged = await this.db.orm.public.Issue.where({ isCurrent: true })
			.where(issue => issue.publishedAt.isNotNull())
			.first();
		if (flagged) return flagged;
		return (
			(await this.db.orm.public.Issue.where(issue => issue.publishedAt.isNotNull())
				.orderBy(issue => issue.number.desc())
				.first()) ?? undefined
		);
	}

	async clearCurrent(exceptId?: string) {
		if (exceptId) {
			await this.db.orm.public.Issue.where(issue => issue.isCurrent.eq(true))
				.where(issue => issue.id.neq(exceptId))
				.update({ isCurrent: false, updatedAt: new Date() });
			return;
		}
		await this.db.orm.public.Issue.where(issue => issue.isCurrent.eq(true)).update({
			isCurrent: false,
			updatedAt: new Date(),
		});
	}

	async countByIssueIds(issueIds: string[]): Promise<Map<string, number>> {
		const counts = new Map<string, number>();
		if (issueIds.length === 0) return counts;
		const rows = await queryRaw<{ count: string; issueId: string }>(
			'SELECT "issueId", COUNT(*)::text AS count FROM "public"."Article" WHERE "issueId" = ANY($1::text[]) GROUP BY "issueId"',
			[issueIds],
		);
		for (const row of rows) {
			counts.set(row.issueId, Number(row.count));
		}
		return counts;
	}

	create(data: IssueCreateInput) {
		return this.db.orm.public.Issue.create({
			...data,
			id: crypto.randomUUID(),
			isCurrent: data.isCurrent ?? false,
			updatedAt: new Date(),
		});
	}

	async update(id: string, data: IssueUpdateInput) {
		return (
			(await this.db.orm.public.Issue.where({ id }).update({
				...data,
				updatedAt: new Date(),
			})) ?? undefined
		);
	}

	async delete(id: string) {
		return (await this.db.orm.public.Issue.where({ id }).delete()) ?? undefined;
	}
}
