import {
	ARTICLE_SECTION_ORDER,
	type ArticleDetailReturn,
	type ArticleSection,
	type ArticleSummaryReturn,
	type IssueDetailReturn,
	type IssueSummaryReturn,
} from "../dtos";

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

export function serializeIssueSummary(row: IssueRow, articleCount: number): IssueSummaryReturn {
	return {
		articleCount,
		coverUrl: row.coverUrl,
		createdAt: row.createdAt.toISOString(),
		description: row.description,
		id: row.id,
		isCurrent: row.isCurrent,
		issueLabel: row.issueLabel,
		number: row.number,
		publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
		subtitle: row.subtitle,
		title: row.title,
		updatedAt: row.updatedAt.toISOString(),
		volume: row.volume,
		year: row.year,
	};
}

export function serializeArticleSummary(row: ArticleRow): ArticleSummaryReturn {
	return {
		authors: [...row.authors],
		doi: row.doi,
		id: row.id,
		issueId: row.issueId,
		pages: row.pages,
		pdfUrl: row.pdfUrl,
		position: row.position,
		publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
		section: row.section as ArticleSection,
		title: row.title,
		views: row.views,
	};
}

export function sortArticles(articles: readonly ArticleRow[]): ArticleRow[] {
	return [...articles].sort((a, b) => {
		const secDiff =
			(ARTICLE_SECTION_ORDER[a.section as ArticleSection] ?? 99) -
			(ARTICLE_SECTION_ORDER[b.section as ArticleSection] ?? 99);
		if (secDiff !== 0) return secDiff;
		if (a.position !== b.position) return a.position - b.position;
		return a.createdAt.getTime() - b.createdAt.getTime();
	});
}

export function serializeIssueDetail(row: IssueRow, articles: readonly ArticleRow[]): IssueDetailReturn {
	const sorted = sortArticles(articles);
	return {
		...serializeIssueSummary(row, sorted.length),
		articles: sorted.map(serializeArticleSummary),
	};
}

export function serializeArticleDetail(row: ArticleRow, issue: IssueRow): ArticleDetailReturn {
	return {
		...serializeArticleSummary(row),
		abstract: row.abstract,
		createdAt: row.createdAt.toISOString(),
		fullText: row.fullText,
		issue: {
			id: issue.id,
			issueLabel: issue.issueLabel,
			number: issue.number,
			title: issue.title,
			volume: issue.volume,
			year: issue.year,
		},
		keywords: [...row.keywords],
		updatedAt: row.updatedAt.toISOString(),
	};
}
