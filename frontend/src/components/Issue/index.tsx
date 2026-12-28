import { useTranslation } from "react-i18next";
import { ArticleCard } from "./ArticleCard";
import { formatIssueVolume } from "./format-issue-volume";

export interface IssueProps {
	issue: {
		articleCount: string | number;
		articles: Array<{
			authors: string[];
			doi?: string | null;
			id: string;
			issueId: string;
			pages: string | null;
			pdfUrl: string | null;
			position: string | number;
			publishedAt: string | null;
			section: string;
			title: string;
			views: string | number;
		}>;
		coverUrl?: string | null;
		description?: string | null;
		id: string;
		isCurrent: boolean;
		issueLabel: string;
		number: string | number;
		publishedAt: string | null;
		subtitle?: string | null;
		title: string;
		volume: string | number;
		year: string | number;
	};
}

const SECTION_ORDER: Array<"EDITORIAL" | "ARTICLES" | "INTERVIEWS" | "TRANSLATIONS" | "REVIEWS"> = [
	"EDITORIAL",
	"ARTICLES",
	"INTERVIEWS",
	"TRANSLATIONS",
	"REVIEWS",
];

const Issue = ({ issue }: IssueProps) => {
	const { t } = useTranslation();
	const volumeLabel = formatIssueVolume({
		issueLabel: issue.issueLabel,
		volume: issue.volume,
		year: issue.year,
	});
	const publishedDate = issue.publishedAt ? issue.publishedAt.slice(0, 10) : null;

	const grouped = SECTION_ORDER.map(section => ({
		articles: issue.articles.filter(article => article.section === section),
		section,
	})).filter(group => group.articles.length > 0);

	return (
		<article className="mx-4 my-4 md:mx-8 md:my-8">
			<span className="mb-4 ml-4 block text-sm font-bold md:mb-4 md:ml-8">
				{volumeLabel}: {issue.title}
			</span>

			<div className="border-brand-border mb-6 flex flex-col items-center border-b px-2 pb-4 md:px-8">
				{issue.coverUrl ? (
					<img
						alt={issue.title}
						className="mb-3 max-h-[85vh] max-w-full rounded"
						src={issue.coverUrl}
					/>
				) : null}
				<span className="mb-2 text-center font-medium">{issue.title}</span>
				{issue.subtitle ? (
					<span className="text-muted-foreground mb-2 text-center text-sm">{issue.subtitle}</span>
				) : null}
				{issue.description ? (
					<p className="text-muted-foreground mb-3 max-w-2xl text-center text-sm">
						{issue.description}
					</p>
				) : null}
				{publishedDate ? (
					<span className="text-sm">
						<strong>{t("issue.published")} </strong>
						{publishedDate}
					</span>
				) : null}
			</div>

			{grouped.map(({ articles, section }) => (
				<div key={section}>
					<strong className="text-brand-foreground my-4 ml-4 block text-[1.4em] font-semibold [font-variant:small-caps] md:my-4 md:ml-8">
						{t(`issue.section.${section}`, { defaultValue: section })}
					</strong>
					{articles.map(article => (
						<ArticleCard
							author={article.authors.join(", ")}
							href={`/issues/${issue.number}/articles/${article.id}`}
							key={article.id}
							pages={article.pages}
							pdfUrl={article.pdfUrl}
							title={article.title}
						/>
					))}
				</div>
			))}
		</article>
	);
};

export default Issue;
