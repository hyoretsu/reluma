import CustomLink from "@/components/Link";

export interface IssueCardProps {
	cover?: string | null;
	description?: string | null;
	number: string;
	title: string;
	volume: string;
}

export function IssueCard({ number, title, volume, cover, description }: IssueCardProps) {
	return (
		<section className="border-brand-border mb-6 border-b pb-6 last-of-type:mb-0 last-of-type:border-0">
			{cover ? (
				<CustomLink href={`/issues/${number}`}>
					<img alt={title} className="mb-2 h-32 rounded object-cover" src={cover} />
				</CustomLink>
			) : null}
			<div>
				<h4 className="mb-1 text-lg font-bold">
					<CustomLink href={`/issues/${number}`}>{title}</CustomLink>
				</h4>
				<span className="text-brand-accent mb-2 block text-sm">{volume}</span>
				{description ? <p className="text-sm">{description}</p> : null}
			</div>
		</section>
	);
}
