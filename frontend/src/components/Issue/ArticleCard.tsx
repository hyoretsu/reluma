import { useTranslation } from "react-i18next";
import { FaRegFilePdf } from "react-icons/fa";
import CustomLink from "@/components/Link";

export interface ArticleCardProps {
	author: string;
	href: string;
	pages?: string | null;
	pdfUrl?: string | null;
	title: string;
}

export function ArticleCard({ title, author, pages, href, pdfUrl }: ArticleCardProps) {
	const { t } = useTranslation();

	return (
		<section className="border-brand-border mb-4 border-b px-2 pb-3 md:px-8 md:pb-6">
			<p className="text-[1.4em] font-semibold [font-variant:small-caps]">
				<CustomLink className="text-brand-accent hover:text-brand-secondary" href={href}>
					{title}
				</CustomLink>
			</p>
			<div className="mt-1 mb-6 flex justify-between text-sm">
				<p>{author}</p>
				{pages ? <span className="text-brand-foreground">{pages}</span> : null}
			</div>
			{pdfUrl ? (
				<a
					className="bg-brand-secondary hover:bg-brand-accent inline-flex cursor-pointer items-center rounded-md px-4 py-2 text-white md:px-4 md:py-3"
					href={pdfUrl}
					rel="noopener noreferrer"
					target="_blank"
				>
					<FaRegFilePdf className="mr-1.5" /> {t("issue.pdf")}
				</a>
			) : null}
		</section>
	);
}
