import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";

import CustomLink from "@/components/Link";

const Sidebar = () => {
	const { t } = useTranslation();

	return (
		<aside className="mx-4 my-8 flex flex-col md:mx-6">
			<strong className="mb-8 text-brand-foreground">{t("sidebar.navigate")}</strong>
			<CustomLink href="/submissions">
				<Button>{t("aufklarung.submissions.newSubmission")}</Button>
			</CustomLink>
		</aside>
	);
};

export default Sidebar;
