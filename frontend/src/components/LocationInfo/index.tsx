import { useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import CustomLink from "@/components/Link";

interface Props {
	children: ReactNode;
}

const LocationInfo = ({ children }: Props) => {
	const { pathname } = useLocation();
	const { t } = useTranslation();

	return (
		<div className="mx-4 mt-4 mb-2 text-sm md:mx-8">
			<CustomLink href="/">{t("aufklarung.nav.home")}</CustomLink>
			<span className="mx-1"> / </span>
			{pathname.match(/\/issues/) && (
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
