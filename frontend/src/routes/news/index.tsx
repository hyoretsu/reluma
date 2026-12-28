import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGetNews } from "@/lib/api";

const PAGE_LIMIT = 10;

function formatDate(iso: string | null | undefined) {
	return iso ? iso.slice(0, 10) : "";
}

const NewsArchive = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.news.title");
	const [page, setPage] = useState(1);

	const query = useGetNews({ query: { limit: PAGE_LIMIT, page } });
	const items = query.data?.items ?? [];
	const pages = query.data?.pages ?? 1;

	return (
		<>
			<LocationInfo>{t("aufklarung.news.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
				{query.isPending ? (
					<div className="space-y-6">
						{Array.from({ length: 4 }).map((_, idx) => (
							<div className="border-brand-border space-y-2 border-b pb-4" key={idx}>
								<Skeleton className="h-6 w-2/3" />
								<Skeleton className="h-4 w-28" />
								<Skeleton className="h-12 w-full" />
							</div>
						))}
					</div>
				) : query.isError ? (
					<ErrorState title={t("aufklarung.news.error")} />
				) : items.length === 0 ? (
					<EmptyState title={t("aufklarung.news.empty")} />
				) : (
					<>
						{items.map(item => {
							const date = formatDate(item.publishedAt ?? item.createdAt);
							return (
								<section
									className="border-brand-border mb-4 border-b pb-4 last-of-type:mb-0 last-of-type:border-0"
									key={item.id}
								>
									<div className="mb-1 flex flex-wrap items-center gap-2">
										<h3 className="text-[1.4em] font-semibold [font-variant:small-caps]">
											<CustomLink
												className="text-brand-accent hover:text-brand-secondary"
												href={`/news/${item.number}`}
											>
												{item.title}
											</CustomLink>
										</h3>
										{item.pinned && (
											<Badge variant="secondary">{t("aufklarung.news.pinned")}</Badge>
										)}
									</div>
									{date && (
										<div className="text-brand-muted-foreground mb-2 flex items-center gap-2">
											<FaCalendarAlt size={16} />
											<span>{date}</span>
										</div>
									)}
									<p className="mb-2 line-clamp-3 text-sm">{item.summary ?? item.body}</p>
									<CustomLink
										className="text-brand-accent hover:text-brand-secondary inline-flex items-center font-bold"
										href={`/news/${item.number}`}
									>
										{t("aufklarung.news.readMore")} <FaChevronRight className="ml-1" />
									</CustomLink>
								</section>
							);
						})}

						{pages > 1 && (
							<div className="mt-6 flex items-center justify-between gap-4">
								<Button
									className="cursor-pointer"
									disabled={page <= 1}
									onClick={() => setPage(current => Math.max(1, current - 1))}
									variant="outline"
								>
									{t("aufklarung.news.previousPage")}
								</Button>
								<span className="text-brand-muted-foreground text-sm">
									{t("aufklarung.news.pageOf", { page, pages })}
								</span>
								<Button
									className="cursor-pointer"
									disabled={page >= pages}
									onClick={() => setPage(current => Math.min(pages, current + 1))}
									variant="outline"
								>
									{t("aufklarung.news.nextPage")}
								</Button>
							</div>
						)}
					</>
				)}
			</section>
		</>
	);
};

export const Route = createFileRoute("/news/")({
	component: NewsArchive,
});
