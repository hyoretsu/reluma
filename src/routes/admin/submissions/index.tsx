import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { requireAdminBeforeLoad } from "@/lib/admin-guard";
import { Button } from "@/components/ui/Button";

const Submissions = () => {
	const [filterOnQueue, setFilter] = useState(true);

	return (
		<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
			<div className="mb-6 flex items-center gap-4 rounded-lg border border-brand-border p-4">
				<span className="font-semibold">Fila</span>
				<Button
					onClick={() => setFilter(old => !old)}
					className={filterOnQueue ? "bg-brand-secondary text-white" : "bg-brand-border text-brand-foreground"}
				>
					Fila
				</Button>
				<Button
					onClick={() => setFilter(old => !old)}
					className={!filterOnQueue ? "bg-brand-secondary text-white" : "bg-brand-border text-brand-foreground"}
				>
					Aprovado
				</Button>
				<span className="ml-auto font-semibold">Arquivo</span>
			</div>
			<div className="space-y-2">
				{[
					{
						author: "Rodstein Rodrigues",
						title: "Situação Limite do Analista: Uma crítica Sartreana a psicanálise em L'homme au Magnétophone",
						status: "Na Fila",
					},
					{
						author: "Rodstein Rodrigues",
						title: "Situação Limite do Analista: Uma crítica Sartreana a psicanálise em L'homme au Magnétophone",
						status: "Na Fila",
					},
				].map(sub => (
					<div key={sub.title} className="border border-brand-border p-4 rounded-lg flex justify-between items-start">
						<div>
							<strong className="block">{sub.author}</strong>
							<p className="text-sm text-brand-foreground">{sub.title}</p>
						</div>
						<span className="font-bold text-brand-accent">{sub.status}</span>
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
