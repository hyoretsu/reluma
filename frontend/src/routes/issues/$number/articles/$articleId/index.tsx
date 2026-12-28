import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FaRegFilePdf } from "react-icons/fa";
import { LuArrowLeft, LuEye } from "react-icons/lu";
import { formatIssueVolume } from "@/components/Issue/format-issue-volume";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";
import { Badge } from "@/components/ui/Badge";
import { useGetIssuesByKeyArticlesByArticleId } from "@/lib/api/generated/api";

const ArticleDetailRoute = () => {
	const { articleId, number } = Route.useParams();
	const { t } = useTranslation();
	const { data, isError, isPending } = useGetIssuesByKeyArticlesByArticleId({
		path: { articleId, key: number },
	});

	if (isPending) {
		return (
			<>
				<LocationInfo>{t("aufklarung.issues.title")}</LocationInfo>
				<section className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
					<div className="bg-muted h-5 w-40 animate-pulse rounded" />
					<div className="bg-muted h-8 w-3/4 animate-pulse rounded" />
					<div className="bg-muted h-4 w-1/2 animate-pulse rounded" />
					<div className="bg-muted h-32 w-full animate-pulse rounded" />
				</section>
			</>
		);
	}

	if (isError || !data) {
		return (
			<>
				<LocationInfo>{t("aufklarung.issues.title")}</LocationInfo>
				<section className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
					<p className="text-muted-foreground text-sm">{t("issue.article.notFound")}</p>
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary inline-flex items-center gap-1.5 text-sm font-medium"
						href={`/issues/${number}`}
					>
						<LuArrowLeft className="h-4 w-4" />
						{t("issue.article.backToIssue")}
					</CustomLink>
				</section>
			</>
		);
	}

	const volumeLabel = formatIssueVolume({
		issueLabel: data.issue.issueLabel,
		volume: Number(data.issue.volume),
		year: Number(data.issue.year),
	});
	document.title = `${data.title} - ${t("app.name")}`;

	return (
		<>
			<LocationInfo>
				{volumeLabel}: {data.issue.title}
			</LocationInfo>
			<article className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary inline-flex items-center gap-1.5 text-sm font-medium"
						href={`/issues/${data.issue.number}`}
					>
						<LuArrowLeft className="h-4 w-4" />
						{t("issue.article.backToIssue")}
					</CustomLink>
					<Badge variant="secondary">
						{t(`issue.section.${data.section}`, { defaultValue: data.section })}
					</Badge>
				</div>

				<header className="border-brand-border space-y-3 border-b pb-5">
					<h1 className="text-2xl font-bold tracking-tight md:text-3xl">{data.title}</h1>
					<p className="text-muted-foreground text-sm font-medium">{data.authors.join(", ")}</p>

					<div className="text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
						{data.pages ? (
							<span>
								<strong>{t("issue.article.pages")}:</strong> {data.pages}
							</span>
						) : null}
						{data.doi ? (
							<span>
								<strong>{t("issue.article.doi")}:</strong>{" "}
								<a
									className="text-brand-accent hover:underline"
									href={`https://doi.org/${data.doi}`}
									rel="noopener noreferrer"
									target="_blank"
								>
									{data.doi}
								</a>
							</span>
						) : null}
						<span className="inline-flex items-center gap-1">
							<LuEye className="h-3.5 w-3.5" />
							{t("issue.article.views")}: {data.views}
						</span>
					</div>

					<div className="pt-2">
						{data.pdfUrl ? (
							<a
								className="bg-brand-secondary hover:bg-brand-accent inline-flex cursor-pointer items-center rounded-md px-4 py-2 text-sm font-medium text-white"
								href={data.pdfUrl}
								rel="noopener noreferrer"
								target="_blank"
							>
								<FaRegFilePdf className="mr-1.5" />
								{t("issue.article.downloadPdf")}
							</a>
						) : (
							<span className="text-muted-foreground text-xs">
								{t("issue.article.pdfUnavailable")}
							</span>
						)}
					</div>
				</header>

				{data.abstract ? (
					<section className="space-y-2">
						<h2 className="text-lg font-semibold">{t("issue.article.abstract")}</h2>
						<p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-line">
							{data.abstract}
						</p>
					</section>
				) : null}

				{data.keywords.length > 0 ? (
					<section className="space-y-2">
						<h2 className="text-sm font-semibold">{t("issue.article.keywords")}</h2>
						<div className="flex flex-wrap gap-2">
							{data.keywords.map(keyword => (
								<Badge key={keyword} variant="outline">
									{keyword}
								</Badge>
							))}
						</div>
					</section>
				) : null}

				{data.fullText ? (
					<section className="border-brand-border space-y-2 border-t pt-5">
						<h2 className="text-lg font-semibold">{t("issue.article.fullText")}</h2>
						<div className="text-foreground/90 text-sm leading-relaxed whitespace-pre-line">
							{data.fullText}
						</div>
					</section>
				) : null}
			</article>
		</>
	);
};

export const Route = createFileRoute("/issues/$number/articles/$articleId/")({
	component: ArticleDetailRoute,
});
