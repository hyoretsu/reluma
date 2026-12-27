import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import LocationInfo from "@/components/LocationInfo";

const Privacy = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.privacy.title");

	const description =
		"Todos os dados informados nesta revista serão usados exclusivamente para os serviços por ela prestados, ficando indisponíveis para qualquer fim por terceiros.";

	return (
		<>
			<LocationInfo>{t("aufklarung.privacy.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
				<p className="text-sm">{description}</p>
			</section>
		</>
	);
};

export const Route = createFileRoute("/privacy/")({
	component: Privacy,
});
