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
			<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
				<img alt="Ficha catalográfica" className="h-auto max-w-full" src="/images/indexCard.svg" />
				<CustomLink
					className="text-brand-accent hover:text-brand-secondary mt-4"
					href="/images/indexCard.png"
					rel="noopener noreferrer"
					target="_blank"
				>
					{t("aufklarung.indexCard.download")}
				</CustomLink>
			</section>
		</>
	);
};

export const Route = createFileRoute("/index_card/")({
	component: IndexCard,
});
