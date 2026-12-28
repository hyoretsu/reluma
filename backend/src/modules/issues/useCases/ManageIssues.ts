import { cache } from "@/shared/infra/cache";
import type { KernelUnitOfWork } from "@/shared/repositories";
import type { CreateIssueBody, IssueDetailReturn, IssueSummaryReturn, UpdateIssueBody } from "../dtos";
import { ISSUES_PUBLIC_CACHE_SCOPE } from "./GetPublicIssues";
import { serializeIssueDetail, serializeIssueSummary } from "./serialize";

export class DraftCannotBeCurrentError extends Error {
	constructor() {
		super("CANNOT_SET_DRAFT_AS_CURRENT");
	}
}

function parseOptionalDate(value: string | null | undefined): Date | null | undefined {
	if (value === undefined) return undefined;
	if (value === null) return null;
	return new Date(value);
}

export interface IssueRow {
	coverUrl: string | null;
	createdAt: Date;
	description: string | null;
	id: string;
	isCurrent: boolean;
	issueLabel: string;
	number: number;
	publishedAt: Date | null;
	subtitle: string | null;
	title: string;
	updatedAt: Date;
	volume: number;
	year: number;
}

export class ManageIssues {
	constructor(private readonly uow: KernelUnitOfWork) {}

	async listAll(): Promise<IssueSummaryReturn[]> {
		return this.uow.run(async ({ issues }) => {
			const rows = await issues.listAll();
			const counts = await issues.countByIssueIds(rows.map(r => r.id));
			return rows.map(row => serializeIssueSummary(row, counts.get(row.id) ?? 0));
		});
	}

	async findById(id: string): Promise<IssueDetailReturn | undefined> {
		return this.uow.run(async ({ issues, articles }) => {
			const row = await issues.findById(id);
			if (!row) return undefined;
			const articlesList = await articles.listByIssueId(row.id);
			return serializeIssueDetail(row, articlesList);
		});
	}

	async create(data: CreateIssueBody): Promise<IssueDetailReturn> {
		const publishedAt = parseOptionalDate(data.publishedAt) ?? null;
		const isCurrent = data.isCurrent ?? false;
		if (isCurrent && !publishedAt) {
			throw new DraftCannotBeCurrentError();
		}

		return this.uow.run(async ({ issues }, afterCommit) => {
			if (isCurrent) {
				await issues.clearCurrent();
			}
			const created = await issues.create({
				coverUrl: data.coverUrl ?? null,
				description: data.description ?? null,
				isCurrent,
				issueLabel: data.issueLabel.trim(),
				number: data.number,
				publishedAt,
				subtitle: data.subtitle ?? null,
				title: data.title.trim(),
				volume: data.volume,
				year: data.year,
			});
			afterCommit(async () => {
				await cache.invalidate(ISSUES_PUBLIC_CACHE_SCOPE);
			});
			const articleRows = await this.uow.repos.articles.listByIssueId(created.id);
			return serializeIssueDetail(created, articleRows);
		});
	}

	async update(id: string, data: UpdateIssueBody): Promise<IssueDetailReturn | undefined> {
		return this.uow.run(async ({ articles, issues }, afterCommit) => {
			const existing = await issues.findById(id);
			if (!existing) return undefined;

			const nextPublishedAt =
				data.publishedAt !== undefined ? parseOptionalDate(data.publishedAt) : existing.publishedAt;
			const nextIsCurrent = data.isCurrent !== undefined ? data.isCurrent : existing.isCurrent;

			if (nextIsCurrent && !nextPublishedAt) {
				throw new DraftCannotBeCurrentError();
			}

			if (data.isCurrent === true && !existing.isCurrent) {
				await issues.clearCurrent(id);
			}

			const updated = await issues.update(id, {
				...(data.coverUrl !== undefined ? { coverUrl: data.coverUrl } : {}),
				...(data.description !== undefined ? { description: data.description } : {}),
				...(data.isCurrent !== undefined ? { isCurrent: data.isCurrent } : {}),
				...(data.issueLabel !== undefined ? { issueLabel: data.issueLabel.trim() } : {}),
				...(data.number !== undefined ? { number: data.number } : {}),
				...(data.publishedAt !== undefined ? { publishedAt: nextPublishedAt } : {}),
				...(data.subtitle !== undefined ? { subtitle: data.subtitle } : {}),
				...(data.title !== undefined ? { title: data.title.trim() } : {}),
				...(data.volume !== undefined ? { volume: data.volume } : {}),
				...(data.year !== undefined ? { year: data.year } : {}),
			});
			if (!updated) return undefined;

			const articleRows = await articles.listByIssueId(updated.id);
			afterCommit(async () => {
				await cache.invalidate(ISSUES_PUBLIC_CACHE_SCOPE);
			});
			return serializeIssueDetail(updated, articleRows);
		});
	}

	delete(id: string): Promise<{ id: string } | undefined> {
		return this.uow.run(async ({ issues }, afterCommit) => {
			const deleted = await issues.delete(id);
			if (!deleted) return undefined;
			afterCommit(async () => {
				await cache.invalidate(ISSUES_PUBLIC_CACHE_SCOPE);
			});
			return { id: deleted.id };
		});
	}
}
