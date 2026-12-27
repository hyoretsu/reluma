import { useTranslation } from "react-i18next";
import { IoMdCloseCircleOutline } from "react-icons/io";

const NotFound = () => {
	const { t } = useTranslation();

	return (
		<section className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center md:p-12">
			<IoMdCloseCircleOutline className="text-brand-accent mb-4 text-6xl" />
			<h2 className="text-2xl font-bold">{t("notFound.title")}</h2>
			<p className="text-brand-accent">{t("notFound.subtitle")}</p>
		</section>
	);
};

export default NotFound;
