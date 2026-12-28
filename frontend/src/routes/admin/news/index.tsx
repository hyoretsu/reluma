import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FaCalendarAlt } from "react-icons/fa";
import { AdminNav } from "@/components/AdminNav";
import { DataTable } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextField } from "@/components/ui/TextField";
import { requireAdminBeforeLoad } from "@/lib/admin-guard";

interface NewsRow {
	id: string;
	title: string;
	date: string;
	published: boolean;
}

const initialNews: NewsRow[] = [
	{
		date: "2018-11-05",
		id: "24",
		published: true,
		title: "Journal Aufklärung is now supported by CAPES/CNPq",
	},
	{
		date: "2018-09-30",
		id: "23",
		published: true,
		title: "New edition published!",
	},
];

const AdminNews = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.admin.news.title");
	const [search, setSearch] = useState("");

	const filtered = initialNews.filter(item =>
		item.title.toLowerCase().includes(search.trim().toLowerCase()),
	);

	return (
		<>
			<AdminNav />
			<section className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
				<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
					<h1 className="text-xl font-bold">{t("aufklarung.admin.news.title")}</h1>
					<div className="w-full sm:max-w-xs">
						<TextField
							id="admin-news-search"
							label={t("actions.search")}
							name="search"
							onValueChange={setSearch}
							placeholder={t("aufklarung.admin.news.searchPlaceholder")}
							value={search}
						/>
					</div>
				</div>

				{filtered.length === 0 ? (
					<EmptyState title={t("aufklarung.admin.news.empty")} />
				) : (
					<DataTable>
						<thead>
							<tr className="border-border border-b text-left">
								<th className="px-4 py-3">{t("aufklarung.admin.news.columnTitle")}</th>
								<th className="px-4 py-3">{t("aufklarung.admin.news.columnDate")}</th>
								<th className="px-4 py-3">{t("aufklarung.admin.news.columnStatus")}</th>
							</tr>
						</thead>
						<tbody>
							{filtered.map(item => (
								<tr className="border-border border-b last:border-0" key={item.id}>
									<td className="px-4 py-3 font-medium">{item.title}</td>
									<td className="text-muted-foreground px-4 py-3">
										<span className="inline-flex items-center gap-1.5">
											<FaCalendarAlt size={12} />
											{item.date}
										</span>
									</td>
									<td className="px-4 py-3">
										{item.published
											? t("aufklarung.admin.news.statusPublished")
											: t("aufklarung.admin.news.statusDraft")}
									</td>
								</tr>
							))}
						</tbody>
					</DataTable>
				)}
			</section>
		</>
	);
};

export const Route = createFileRoute("/admin/news/")({
	beforeLoad: requireAdminBeforeLoad,
	component: AdminNews,
});
