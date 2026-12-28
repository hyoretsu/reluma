import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FaChevronRight } from "react-icons/fa";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const Welcome = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.welcome.title");

	return (
		<>
			<LocationInfo>{t("aufklarung.welcome.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl space-y-6 px-4 py-6 text-sm sm:px-6 lg:px-8">
				<h2 className="text-brand-accent text-[1.4em] font-semibold [font-variant:small-caps]">
					{t("aufklarung.welcome.title")}
				</h2>
				<p>{t("aufklarung.welcome.description")}</p>
				<p>
					A <em>Revista Aufklärung</em> adota o processo de revisão cega pelos pares (double blind
					peer review) e tem como base revisores especializados a partir da base de Currículos da
					Plataforma Lattes, preferencialmente membros ligados à pós-graduação na área.
				</p>
				<div className="border-brand-border flex flex-wrap gap-6 border-t pt-4">
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary inline-flex items-center font-bold"
						href="/issues/current"
					>
						{t("aufklarung.welcome.currentIssueLink")} <FaChevronRight className="ml-1" />
					</CustomLink>
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary inline-flex items-center font-bold"
						href="/submissions"
					>
						{t("aufklarung.welcome.submissionsLink")} <FaChevronRight className="ml-1" />
					</CustomLink>
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary inline-flex items-center font-bold"
						href="/about"
					>
						{t("aufklarung.about.title")} <FaChevronRight className="ml-1" />
					</CustomLink>
				</div>
			</section>
		</>
	);
};

export const Route = createFileRoute("/welcome/")({
	component: Welcome,
});
