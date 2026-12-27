import { Link as RouterLink, useLocation } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface NavLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
	to: string;
	children: ReactNode;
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
	const isActive = pathname === to;

	return (
		<RouterLink
			className={cn(
				"text-brand-accent hover:border-brand-secondary hover:text-brand-secondary px-4 py-2 pb-[calc(1.5vh_-_3px)] text-xl hover:border-b-2 md:text-2xl",
				isActive ? activeClassName : "",
				className,
			)}
			to={to}
			{...props}
		>
			{children}
		</RouterLink>
	);
}
