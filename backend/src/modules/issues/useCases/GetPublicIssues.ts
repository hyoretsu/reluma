import { cache } from "@/shared/infra/cache";
import type { KernelUnitOfWork } from "@/shared/repositories";
import type { ArticleDetailReturn, IssueDetailReturn, IssueSummaryReturn } from "../dtos";
import { serializeArticleDetail, serializeIssueDetail, serializeIssueSummary } from "./serialize";

export const ISSUES_PUBLIC_CACHE_SCOPE = "issues:public";

export class GetPublicIssues {
	constructor(private readonly uow: KernelUnitOfWork) {}

	list(): Promise<IssueSummaryReturn[]> {
		return cache.read(ISSUES_PUBLIC_CACHE_SCOPE, "list", async () => {
			const issues = await this.uow.repos.issues.listAll();
			const counts = await this.uow.repos.issues.countByIssueIds(issues.map(i => i.id));
			return issues
				.filter(issue => issue.publishedAt !== null)
				.map(issue => serializeIssueSummary(issue, counts.get(issue.id) ?? 0));
		});
	}

	async current(): Promise<IssueDetailReturn | undefined> {
		const cached = await cache.read<IssueDetailReturn | null>(
			ISSUES_PUBLIC_CACHE_SCOPE,
			"current",
			async () => {
				const issue = await this.uow.repos.issues.findCurrentPublished();
				if (!issue) return null;
				const articles = await this.uow.repos.articles.listByIssueId(issue.id);
				return serializeIssueDetail(issue, articles);
			},
		);
		return cached ?? undefined;
	}

	async byNumber(number: number): Promise<IssueDetailReturn | undefined> {
		const cached = await cache.read<IssueDetailReturn | null>(
			ISSUES_PUBLIC_CACHE_SCOPE,
			`number:${number}`,
			async () => {
				const issue = await this.uow.repos.issues.findPublishedByNumber(number);
				if (!issue) return null;
				const articles = await this.uow.repos.articles.listByIssueId(issue.id);
				return serializeIssueDetail(issue, articles);
			},
		);
		return cached ?? undefined;
	}

	async articleByNumberAndId(number: number, articleId: string): Promise<ArticleDetailReturn | undefined> {
		const issue = await this.uow.repos.issues.findPublishedByNumber(number);
		if (!issue) return undefined;
		const article = await this.uow.repos.articles.incrementViewsAndReturn(articleId, issue.id);
		if (!article) return undefined;
		return serializeArticleDetail(article, issue);
	}
}
