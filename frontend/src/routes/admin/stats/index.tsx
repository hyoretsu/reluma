import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AdminNav } from "@/components/AdminNav";
import { StatCard } from "@/components/ui/StatCard";
import { requireAdminBeforeLoad } from "@/lib/admin-guard";

const AdminStats = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.admin.stats.title");

	const stats = [
		{ label: t("aufklarung.admin.stats.issues"), value: "19" },
		{ label: t("aufklarung.admin.stats.articles"), value: "13" },
		{ label: t("aufklarung.admin.stats.news"), value: "24" },
		{ label: t("aufklarung.admin.stats.submissions"), value: "2" },
	];

	return (
		<>
			<AdminNav />
			<section className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
				<div>
					<h1 className="text-xl font-bold">{t("aufklarung.admin.stats.title")}</h1>
					<p className="text-muted-foreground text-sm">{t("aufklarung.admin.stats.subtitle")}</p>
				</div>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{stats.map(stat => (
						<StatCard key={stat.label} label={stat.label} value={stat.value} />
					))}
				</div>
			</section>
		</>
	);
};

export const Route = createFileRoute("/admin/stats/")({
	beforeLoad: requireAdminBeforeLoad,
	component: AdminStats,
});
