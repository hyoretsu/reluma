import { useLocation, useMatch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import type { ReactNode } from "react";

interface Props {
	children: ReactNode;
}

const LocationInfo = ({ children }: Props) => {
	const { pathname } = useLocation();
	const { t } = useTranslation();
	const issuesRoute = useMatch({ to: "/issues" });

	return (
		<div className="text-sm mx-4 mb-2 md:mx-8">
			<CustomLink href="/">{t("aufklarung.nav.home")}</CustomLink>
			<span className="mx-1"> / </span>
			{issuesRoute?.isActive && (
				<span>
					<CustomLink href="/issues">{t("aufklarung.nav.archives")}</CustomLink>
					<span className="mx-1"> / </span>
				</span>
			)}
			<span className="text-brand-accent">{children}</span>
		</div>
	);
};

export default LocationInfo;
