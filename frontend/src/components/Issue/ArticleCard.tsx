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
		<section className="border-brand-border mb-4 border-b px-2 pb-3 md:px-8 md:pb-6">
			<p className="text-[1.4em] font-semibold [font-variant:small-caps]">
				<CustomLink className="text-brand-accent hover:text-brand-secondary" href={href}>
					{title}
				</CustomLink>
			</p>
			<div className="mt-1 mb-6 flex justify-between text-sm">
				<p>{author}</p>
				<span className="text-brand-foreground">{pages}</span>
			</div>
			<button
				className="bg-brand-secondary hover:bg-brand-accent mr-auto mb-2 rounded-md px-4 py-2 text-white md:mr-auto md:mb-0 md:ml-auto md:px-4 md:py-4"
				type="button"
			>
				<FaRegFilePdf className="mr-1" /> PDF
			</button>
		</section>
	);
}
