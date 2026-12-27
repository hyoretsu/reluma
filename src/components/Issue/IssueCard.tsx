import CustomLink from "@/components/Link";

export interface IssueCardProps {
	number: string;
	title: string;
	volume: string;
	cover: string;
}

export function IssueCard({ number, title, volume, cover }: IssueCardProps) {
	return (
		<section className="border-b border-brand-border pb-6 mb-6 last-of-type:border-0 last-of-type:mb-0">
			<CustomLink href={`/issues/${number}`}>
				<img src={cover} alt="Capa da edição" className="h-32 object-cover rounded mb-2" />
			</CustomLink>
			<div>
				<h4 className="text-lg font-bold mb-1">
					<CustomLink href={`/issues/${number}`}>{title}</CustomLink>
				</h4>
				<span className="block text-brand-accent text-sm mb-2">{volume}</span>
				<p className="text-sm">
					As opiniões e conceitos veiculados por este periódico são de responsabilidade dos seus
					autores, que gozam de plena liberdade de opinião e de crítica.
				</p>
			</div>
		</section>
	);
}
