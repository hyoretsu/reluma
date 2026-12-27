import { Link as RouterLink, useLocation } from "@tanstack/react-router";
import { useMatch } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import type { AnchorHTMLAttributes } from "react";

interface NavLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
	to: string;
	children: React.ReactNode;
	className?: string;
	activeClassName?: string;
}

export function NavLink({
	to,
	children,
	className,
	activeClassName = "text-brand-secondary border-b-2 border-brand-secondary",
	...props
}: NavLinkProps) {
	const { pathname } = useLocation();
	const match = useMatch({ to });
	const isActive = match ? match.isActive : pathname === to;

	return (
		<RouterLink
			to={to}
			className={cn(
				"px-4 py-2 pb-[calc(1.5vh_-_3px)] text-xl text-brand-accent hover:border-b-2 hover:border-brand-secondary hover:text-brand-secondary md:text-2xl",
				isActive ? activeClassName : "",
				className,
			)}
			{...props}
		>
			{children}
		</RouterLink>
	);
}
