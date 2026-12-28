import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import Issue from "@/components/Issue";
import { formatIssueVolume } from "@/components/Issue/format-issue-volume";
import LocationInfo from "@/components/LocationInfo";
import { useGetIssuesByKey } from "@/lib/api/generated/api";

const IssueRoute = () => {
	const { number } = Route.useParams();
	const { t } = useTranslation();
	const { data, isError, isPending } = useGetIssuesByKey({ path: { key: number } });

	if (isPending) {
		return (
			<>
				<LocationInfo>{t("aufklarung.issues.title")}</LocationInfo>
				<section className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
					<div className="bg-muted h-6 w-64 animate-pulse rounded" />
					<div className="bg-muted h-64 w-full animate-pulse rounded" />
				</section>
			</>
		);
	}

	if (isError || !data) {
		return (
			<>
				<LocationInfo>{t("aufklarung.issues.title")}</LocationInfo>
				<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
					<p className="text-muted-foreground text-sm">{t("issue.notFound")}</p>
				</section>
			</>
		);
	}

	const label = `${formatIssueVolume(data)}: ${data.title}`;
	document.title = `${label} - ${t("app.name")}`;

	return (
		<>
			<LocationInfo>{label}</LocationInfo>
			<Issue issue={data} />
		</>
	);
};

export const Route = createFileRoute("/issues/$number/")({
	component: IssueRoute,
});
