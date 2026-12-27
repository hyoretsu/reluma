import CustomLink from "@/components/Link";

export interface IssueCardProps {
	number: string;
	title: string;
	volume: string;
	cover: string;
}

export function IssueCard({ number, title, volume, cover }: IssueCardProps) {
	return (
		<section className="border-brand-border mb-6 border-b pb-6 last-of-type:mb-0 last-of-type:border-0">
			<CustomLink href={`/issues/${number}`}>
				<img alt="Capa da edição" className="mb-2 h-32 rounded object-cover" src={cover} />
			</CustomLink>
			<div>
				<h4 className="mb-1 text-lg font-bold">
					<CustomLink href={`/issues/${number}`}>{title}</CustomLink>
				</h4>
				<span className="text-brand-accent mb-2 block text-sm">{volume}</span>
				<p className="text-sm">
					As opiniões e conceitos veiculados por este periódico são de responsabilidade dos seus
					autores, que gozam de plena liberdade de opinião e de crítica.
				</p>
			</div>
		</section>
	);
}
