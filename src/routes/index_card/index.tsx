import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const IndexCard = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.indexCard.title");

	return (
		<>
			<LocationInfo>{t("aufklarung.indexCard.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
				<img src="/images/indexCard.svg" alt="Ficha catalográfica" className="max-w-full h-auto" />
				<CustomLink href="/images/indexCard.png" className="mt-4 text-brand-accent hover:text-brand-secondary" target="_blank" rel="noopener noreferrer">
					{t("aufklarung.indexCard.download")}
				</CustomLink>
			</section>
		</>
	);
};

export const Route = createFileRoute("/index_card/")({
	component: IndexCard,
});
