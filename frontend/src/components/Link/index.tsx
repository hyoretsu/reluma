import { Link as RouterLink } from "@tanstack/react-router";
import type { AnchorHTMLAttributes } from "react";

const staticFileExtensions = [
	".png",
	".jpg",
	".jpeg",
	".svg",
	".webp",
	".gif",
	".pdf",
	".ico",
	".woff",
	".woff2",
];

function isStaticFile(href: string): boolean {
	if (!href.startsWith("/")) return false;
	const pathname = href.split("?", 1)[0];
	return staticFileExtensions.some(ext => pathname.toLowerCase().endsWith(ext));
}

interface CustomLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	href: string;
}

const CustomLink = ({ children, href, ...props }: CustomLinkProps) => {
	const external = /^https?:\/\//i.test(href) || href.startsWith("mailto:");

	if (external || isStaticFile(href)) {
		return (
			<a
				href={href}
				rel={external ? "noopener noreferrer" : undefined}
				target={external || isStaticFile(href) ? "_blank" : undefined}
				{...props}
			>
				{children}
			</a>
		);
	}

	if (href.startsWith("#")) {
		return (
			<a href={href} {...props}>
				{children}
			</a>
		);
	}

	return (
		<RouterLink to={href} {...props}>
			{children}
		</RouterLink>
	);
};

export default CustomLink;
