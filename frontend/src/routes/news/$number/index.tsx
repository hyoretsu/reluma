import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { FaCalendarAlt } from "react-icons/fa";
import LocationInfo from "@/components/LocationInfo";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGetNewsByNumber } from "@/lib/api";

function formatDate(iso: string | null | undefined) {
	return iso ? iso.slice(0, 10) : "";
}

const NewsDetail = () => {
	const { t } = useTranslation();
	const { number } = Route.useParams();
	const query = useGetNewsByNumber({ path: { number } });
	const item = query.data;

	useEffect(() => {
		document.title = item?.title ?? t("aufklarung.news.title");
	}, [item?.title, t]);

	if (query.isPending) {
		return (
			<>
				<LocationInfo>{t("aufklarung.news.title")}</LocationInfo>
				<section className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
					<Skeleton className="h-8 w-2/3" />
					<Skeleton className="h-4 w-32" />
					<Skeleton className="h-24 w-full" />
					<Skeleton className="h-24 w-5/6" />
				</section>
			</>
		);
	}

	if (query.isError) {
		const status = (query.error as { status?: number } | null)?.status;
		if (status === 404) {
			return (
				<>
					<LocationInfo>{t("aufklarung.news.title")}</LocationInfo>
					<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
						<EmptyState title={t("aufklarung.news.notFound")} />
					</section>
				</>
			);
		}
		return (
			<>
				<LocationInfo>{t("aufklarung.news.title")}</LocationInfo>
				<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
					<ErrorState title={t("aufklarung.news.error")} />
				</section>
			</>
		);
	}

	if (!item) {
		return (
			<>
				<LocationInfo>{t("aufklarung.news.title")}</LocationInfo>
				<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
					<EmptyState title={t("aufklarung.news.notFound")} />
				</section>
			</>
		);
	}

	const date = formatDate(item.publishedAt ?? item.createdAt);

	return (
		<>
			<LocationInfo>{item.title}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
				<h2 className="mb-2 text-[1.4em] font-bold">{item.title}</h2>
				<div className="text-brand-muted-foreground mb-4 flex flex-wrap items-center gap-3 text-sm">
					{date && (
						<span className="inline-flex items-center gap-2">
							<FaCalendarAlt size={16} />
							<span>{date}</span>
						</span>
					)}
					{item.author?.name && (
						<span>{t("aufklarung.news.byAuthor", { name: item.author.name })}</span>
					)}
				</div>
				{item.body.split("\n\n").map((paragraph, idx) => (
					<p className="mb-4 text-sm whitespace-pre-line" key={idx}>
						{paragraph}
					</p>
				))}
			</section>
		</>
	);
};

export const Route = createFileRoute("/news/$number/")({
	component: NewsDetail,
	loader: ({ params }) => {
		if (!/^[1-9][0-9]*$/.test(params.number)) throw notFound();
	},
});
