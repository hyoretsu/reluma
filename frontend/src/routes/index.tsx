import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import Issue from "@/components/Issue";
import CustomLink from "@/components/Link";

const Homepage = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.site.name");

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
						Saiba mais <FaChevronRight className="ml-1" />
					</CustomLink>
				</article>
				<article className="border-brand-border flex-1 border-b-[1px] pb-4 md:border-b-0 md:pb-0">
					<h3 className="text-brand-accent mb-2 text-[1.4em] font-semibold [font-variant:small-caps]">
						<CustomLink className="text-brand-accent hover:text-brand-secondary" href="/news/24">
							Journal Aufklärung is now supported by CAPES/CNPq
						</CustomLink>
					</h3>
					<div className="text-brand-muted-foreground mb-2 flex items-center gap-2">
						<FaCalendarAlt size={16} />
						<span>2018-11-05</span>
					</div>
					<p className="text-sm">
						Journal Aufklärung got APPROVAL in the Public Edict "Chamada CNPq/CAPES No 26/2017 –
						Programa Editorial" [441153/2017-8].
					</p>
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary inline-flex items-center font-bold"
						href="/news/24"
					>
						Saiba mais <FaChevronRight className="ml-1" />
					</CustomLink>
				</article>
			</div>
			<h3 className="text-brand-accent mt-8 mb-2 text-[1.4em] font-semibold [font-variant:small-caps]">
				{t("aufklarung.homepage.currentIssue")}
			</h3>
			<Issue />
		</section>
	);
};

export const Route = createFileRoute("/")({
	component: Homepage,
});
