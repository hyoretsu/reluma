import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { requireAdminBeforeLoad } from "@/lib/admin-guard";

const Submissions = () => {
	const [filterOnQueue, setFilter] = useState(true);

	return (
		<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
			<div className="border-brand-border mb-6 flex items-center gap-4 rounded-lg border p-4">
				<span className="font-semibold">Fila</span>
				<Button
					className={
						filterOnQueue
							? "bg-brand-secondary text-white"
							: "bg-brand-border text-brand-foreground"
					}
					onClick={() => setFilter(old => !old)}
				>
					Fila
				</Button>
				<Button
					className={
						!filterOnQueue
							? "bg-brand-secondary text-white"
							: "bg-brand-border text-brand-foreground"
					}
					onClick={() => setFilter(old => !old)}
				>
					Aprovado
				</Button>
				<span className="ml-auto font-semibold">Arquivo</span>
			</div>
			<div className="space-y-2">
				{[
					{
						author: "Rodstein Rodrigues",
						status: "Na Fila",
						title: "Situação Limite do Analista: Uma crítica Sartreana a psicanálise em L'homme au Magnétophone",
					},
					{
						author: "Rodstein Rodrigues",
						status: "Na Fila",
						title: "Situação Limite do Analista: Uma crítica Sartreana a psicanálise em L'homme au Magnétophone",
					},
				].map(sub => (
					<div
						className="border-brand-border flex items-start justify-between rounded-lg border p-4"
						key={sub.title}
					>
						<div>
							<strong className="block">{sub.author}</strong>
							<p className="text-brand-foreground text-sm">{sub.title}</p>
						</div>
						<span className="text-brand-accent font-bold">{sub.status}</span>
					</div>
				))}
			</div>
		</section>
	);
};

export const Route = createFileRoute("/admin/submissions/")({
	beforeLoad: requireAdminBeforeLoad,
	component: Submissions,
});
