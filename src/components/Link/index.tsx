import { Link as RouterLink } from "@tanstack/react-router";
import type { AnchorHTMLAttributes } from "react";

interface CustomLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	href: string;
}

const CustomLink = ({ children, href, ...props }: CustomLinkProps) => {
	if (href.startsWith("http") || href.includes(".png")) {
		return (
			<a href={href} target="_blank" rel="noopener noreferrer" {...props}>
				{children}
			</a>
		);
	}
	if (href.startsWith("mailto:")) {
		return <a href={href}>{children}</a>;
	}

	return <RouterLink to={href} {...props}>{children}</RouterLink>;
};

export default CustomLink;
