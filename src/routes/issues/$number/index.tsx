import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import LocationInfo from "@/components/LocationInfo";
import Issue from "@/components/Issue";

const IssueRoute = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.issues.title");

	return (
		<>
			<LocationInfo>v. 7 n. Especial (2020): Dossiê Sartre</LocationInfo>
			<Issue />
		</>
	);
};

export const Route = createFileRoute("/issues/$number/")({
	component: IssueRoute,
});
