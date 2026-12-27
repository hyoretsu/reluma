import { createFileRoute } from "@tanstack/react-router";
import { FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import Issue from "@/components/Issue";

const Homepage = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.site.name");

	return (
		<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
			<div className="flex flex-col md:flex-row gap-6 border-l-[1px] border-brand-border md:border-l-0 md:border-t-0 md:border-brand-border">
				<article className="flex-1 border-b-[1px] border-brand-border md:border-b-0 pb-4 md:pb-0">
					<h3 className="text-[1.4em] font-semibold [font-variant:small-caps] text-brand-accent mb-2">
						<CustomLink href="/welcome">{t("aufklarung.homepage.welcome")}</CustomLink>
					</h3>
					<div className="flex items-center gap-2 text-brand-muted-foreground mb-2">
						<FaCalendarAlt size={16} />
						<span>2019-10-28</span>
					</div>
					<p className="text-sm">
						A <em>Revista Aufklärung</em> adota o processo de revisão cega pelos pares (double blind
						peer review) e tem como base revisores especializados a partir da base de Currículos da
						Plataforma Lattes, preferencialmente membros ligados à pós-graduação na área.
					</p>
					<CustomLink href="/info" className="text-brand-accent font-bold hover:text-brand-secondary">
						Saiba mais <FaChevronRight className="ml-1" />
					</CustomLink>
				</article>
				<article className="flex-1 border-b-[1px] border-brand-border md:border-b-0 pb-4 md:pb-0">
					<h3 className="text-[1.4em] font-semibold [font-variant:small-caps] text-brand-accent mb-2">
						<CustomLink href="/news/24">Journal Aufklärung is now supported by CAPES/CNPq</CustomLink>
					</h3>
					<div className="flex items-center gap-2 text-brand-muted-foreground mb-2">
						<FaCalendarAlt size={16} />
						<span>2018-11-05</span>
					</div>
					<p className="text-sm">
						Journal Aufklärung got APPROVAL in the Public Edict "Chamada CNPq/CAPES No 26/2017 –
						Programa Editorial" [441153/2017-8].
					</p>
					<CustomLink href="/news/24" className="text-brand-accent font-bold hover:text-brand-secondary">
						Saiba mais <FaChevronRight className="ml-1" />
					</CustomLink>
				</article>
			</div>
			<h3 className="text-[1.4em] font-semibold [font-variant:small-caps] text-brand-accent mt-8 mb-2">
				{t("aufklarung.homepage.currentIssue")}
			</h3>
			<Issue />
		</section>
	);
};

export const Route = createFileRoute("/")({
	component: Homepage,
});
