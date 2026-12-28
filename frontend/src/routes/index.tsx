import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import Issue from "@/components/Issue";
import CustomLink from "@/components/Link";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGetNews } from "@/lib/api";
import { useGetIssuesCurrent } from "@/lib/api/generated/api";

function formatDate(iso: string | null | undefined) {
	return iso ? iso.slice(0, 10) : "";
}

const Homepage = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.site.name");
	const { data: currentIssue } = useGetIssuesCurrent();

	const featuredQuery = useGetNews({ query: { featured: true, limit: 1, page: 1 } });
	const featuredItem = featuredQuery.data?.items[0];
	const fallbackQuery = useGetNews(
		{ query: { limit: 1, page: 1 } },
		{ query: { enabled: !featuredQuery.isPending && !featuredItem } },
	);

	const isPending = featuredQuery.isPending || (!featuredItem && fallbackQuery.isPending);
	const item = featuredItem ?? fallbackQuery.data?.items[0];
	const date = formatDate(item?.publishedAt ?? item?.createdAt);
	const excerpt = item ? (item.summary ?? item.body) : "";

	return (
		<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
			<div className="border-brand-border md:border-brand-border flex flex-col gap-6 border-l-[1px] md:flex-row md:border-t-0 md:border-l-0">
				<article className="border-brand-border flex-1 border-b-[1px] pb-4 md:border-b-0 md:pb-0">
					<h3 className="text-brand-accent mb-2 text-[1.4em] font-semibold [font-variant:small-caps]">
						<CustomLink className="text-brand-accent hover:text-brand-secondary" href="/welcome">
							{t("aufklarung.homepage.welcome")}
						</CustomLink>
					</h3>
					<div className="text-brand-muted-foreground mb-2 flex items-center gap-2">
						<FaCalendarAlt size={16} />
						<span>2019-10-28</span>
					</div>
					<p className="text-sm">
						A <em>Revista Aufklärung</em> adota o processo de revisão cega pelos pares (double
						blind peer review) e tem como base revisores especializados a partir da base de
						Currículos da Plataforma Lattes, preferencialmente membros ligados à pós-graduação na
						área.
					</p>
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary inline-flex items-center font-bold"
						href="/info"
					>
						{t("aufklarung.homepage.readMore")} <FaChevronRight className="ml-1" />
					</CustomLink>
				</article>
				{isPending ? (
					<article className="border-brand-border flex-1 space-y-2 border-b-[1px] pb-4 md:border-b-0 md:pb-0">
						<Skeleton className="h-7 w-3/4" />
						<Skeleton className="h-4 w-28" />
						<Skeleton className="h-14 w-full" />
						<Skeleton className="h-4 w-24" />
					</article>
				) : item ? (
					<article className="border-brand-border flex-1 border-b-[1px] pb-4 md:border-b-0 md:pb-0">
						<h3 className="text-brand-accent mb-2 text-[1.4em] font-semibold [font-variant:small-caps]">
							<CustomLink
								className="text-brand-accent hover:text-brand-secondary"
								href={`/news/${item.number}`}
							>
								{item.title}
							</CustomLink>
						</h3>
						{date && (
							<div className="text-brand-muted-foreground mb-2 flex items-center gap-2">
								<FaCalendarAlt size={16} />
								<span>{date}</span>
							</div>
						)}
						<p className="line-clamp-4 text-sm">{excerpt}</p>
						<CustomLink
							className="text-brand-accent hover:text-brand-secondary inline-flex items-center font-bold"
							href={`/news/${item.number}`}
						>
							{t("aufklarung.homepage.readMore")} <FaChevronRight className="ml-1" />
						</CustomLink>
					</article>
				) : null}
			</div>
			<h3 className="text-brand-accent mt-8 mb-2 text-[1.4em] font-semibold [font-variant:small-caps]">
				{t("aufklarung.homepage.currentIssue")}
			</h3>
			{currentIssue ? <Issue issue={currentIssue} /> : null}
		</section>
	);
};

export const Route = createFileRoute("/")({
	component: Homepage,
});
