import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AdminNav } from "@/components/AdminNav";
import { DataTable } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextField } from "@/components/ui/TextField";
import { requireAdminBeforeLoad } from "@/lib/admin-guard";

interface UserRow {
	id: string;
	name: string;
	email: string;
	role: string;
	createdAt: string;
}

const initialUsers: UserRow[] = [
	{
		createdAt: "2024-01-10",
		email: "editor@example.com",
		id: "1",
		name: "Editor Demo",
		role: "editor",
	},
	{
		createdAt: "2024-02-18",
		email: "user@example.com",
		id: "2",
		name: "Usuário Demo",
		role: "user",
	},
];

const AdminUsers = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.admin.users.title");
	const [search, setSearch] = useState("");

	const filtered = initialUsers.filter(
		item =>
			item.name.toLowerCase().includes(search.trim().toLowerCase()) ||
			item.email.toLowerCase().includes(search.trim().toLowerCase()),
	);

	return (
		<>
			<AdminNav />
			<section className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
				<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
					<h1 className="text-xl font-bold">{t("aufklarung.admin.users.title")}</h1>
					<div className="w-full sm:max-w-xs">
						<TextField
							id="admin-users-search"
							label={t("actions.search")}
							name="search"
							onValueChange={setSearch}
							placeholder={t("aufklarung.admin.users.searchPlaceholder")}
							value={search}
						/>
					</div>
				</div>

				{filtered.length === 0 ? (
					<EmptyState title={t("aufklarung.admin.users.empty")} />
				) : (
					<DataTable>
						<thead>
							<tr className="border-border border-b text-left">
								<th className="px-4 py-3">{t("aufklarung.admin.users.columnName")}</th>
								<th className="px-4 py-3">{t("aufklarung.admin.users.columnEmail")}</th>
								<th className="px-4 py-3">{t("aufklarung.admin.users.columnRole")}</th>
								<th className="px-4 py-3">{t("aufklarung.admin.users.columnCreatedAt")}</th>
							</tr>
						</thead>
						<tbody>
							{filtered.map(item => (
								<tr className="border-border border-b last:border-0" key={item.id}>
									<td className="px-4 py-3 font-medium">{item.name}</td>
									<td className="px-4 py-3">{item.email}</td>
									<td className="px-4 py-3">{item.role}</td>
									<td className="text-muted-foreground px-4 py-3">{item.createdAt}</td>
								</tr>
							))}
						</tbody>
					</DataTable>
				)}
			</section>
		</>
	);
};

export const Route = createFileRoute("/admin/users/")({
	beforeLoad: requireAdminBeforeLoad,
	component: AdminUsers,
});
