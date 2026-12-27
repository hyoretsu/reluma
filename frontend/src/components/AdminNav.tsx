import { useTranslation } from "react-i18next";
import CustomLink from "@/components/Link";

const items = ["submissions", "issues", "news", "users", "stats"] as const;

export function AdminNav() {
	const { t } = useTranslation();
	return (
		<nav className="bg-brand-background mx-auto mt-[1%] grid w-11/12 grid-cols-5 overflow-hidden rounded-xl border-[3px] border-[#006798] md:w-1/2">
			{items.map(item => (
				<CustomLink
					className="border-brand-border text-foreground hover:bg-brand-muted hover:text-brand-accent py-4 text-center not-first:border-l-[3px]"
					href={`/admin/${item}`}
					key={item}
				>
					{t(`aufklarung.admin.nav.${item}`)}
				</CustomLink>
			))}
		</nav>
	);
}
