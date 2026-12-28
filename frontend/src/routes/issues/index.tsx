import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { formatIssueVolume } from "@/components/Issue/format-issue-volume";
import { IssueCard } from "@/components/Issue/IssueCard";
import LocationInfo from "@/components/LocationInfo";
import { useGetIssues } from "@/lib/api/generated/api";

const Archives = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.issues.title");
	const { data, isError, isPending } = useGetIssues();

	return (
		<>
			<LocationInfo>{t("aufklarung.breadcrumb.archives")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
				{isPending ? (
					<div className="space-y-4">
						<div className="bg-muted h-32 animate-pulse rounded" />
						<div className="bg-muted h-32 animate-pulse rounded" />
					</div>
				) : isError ? (
					<p className="text-destructive text-sm">{t("issue.loadError")}</p>
				) : !data || data.length === 0 ? (
					<p className="text-muted-foreground text-sm">{t("issue.empty")}</p>
				) : (
					data.map(issue => (
						<IssueCard
							cover={issue.coverUrl}
							description={issue.description}
							key={issue.id}
							number={String(issue.number)}
							title={issue.title}
							volume={formatIssueVolume(issue)}
						/>
					))
				)}
			</section>
		</>
	);
};

export const Route = createFileRoute("/issues/")({
	component: Archives,
});
