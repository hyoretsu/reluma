import { useTranslation } from "react-i18next";
import CustomLink from "@/components/Link";
import { Button } from "@/components/ui/Button";

const Sidebar = () => {
	const { t } = useTranslation();

	return (
		<aside className="mx-4 my-8 flex flex-col md:mx-6">
			<strong className="text-brand-foreground mb-8">{t("sidebar.navigate")}</strong>
			<CustomLink href="/submissions">
				<Button>{t("aufklarung.submissions.newSubmission")}</Button>
			</CustomLink>
		</aside>
	);
};

export default Sidebar;
