import { useLocation } from "@tanstack/react-router";

import CustomLink from "@/components/Link";
import type { ReactNode } from "react";

interface Props {
	children: ReactNode;
}

const LocationInfo = ({ children }: Props) => {
	const { pathname } = useLocation();

	return (
		<div className="text-sm mx-4 mb-2 md:mx-8">
			<CustomLink href="/">Início</CustomLink>
			<span className="mx-1"> / </span>
			{pathname.match(/\/issues/) && (
				<span>
					<CustomLink href="/issues">Arquivos</CustomLink>
					<span className="mx-1"> / </span>
				</span>
			)}
			<span className="text-brand-accent">{children}</span>
		</div>
	);
};

export default LocationInfo;
