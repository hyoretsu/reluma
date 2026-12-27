import { FaRegFilePdf } from "react-icons/fa";

import CustomLink from "@/components/Link";

export interface ArticleCardProps {
	title: string;
	author: string;
	pages: string;
	href: string;
}

export function ArticleCard({ title, author, pages, href }: ArticleCardProps) {
	return (
		<section className="border-b border-brand-border px-2 md:px-8 pb-3 md:pb-6 mb-4">
			<p className="text-[1.4em] font-semibold [font-variant:small-caps]">
				<CustomLink href={href} className="text-brand-accent hover:text-brand-secondary">
					{title}
				</CustomLink>
			</p>
			<div className="flex justify-between text-sm mt-1 mb-6">
				<p>{author}</p>
				<span className="text-brand-foreground">{pages}</span>
			</div>
			<button type="button" className="text-white bg-brand-secondary px-4 py-2 md:px-4 md:py-4 rounded-md mr-auto md:mr-auto hover:bg-brand-accent mb-2 md:mb-0 md:ml-auto">
				<FaRegFilePdf className="mr-1" /> PDF
			</button>
		</section>
	);
}
