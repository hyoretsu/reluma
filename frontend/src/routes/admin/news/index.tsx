import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FaCalendarAlt } from "react-icons/fa";
import { LuEye, LuEyeOff, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import { AdminNav } from "@/components/AdminNav";
import { ActionGroup } from "@/components/ui/ActionGroup";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmActionButton } from "@/components/ui/ConfirmActionButton";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { DataTable } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextField } from "@/components/ui/TextField";
import { requireAdminBeforeLoad } from "@/lib/admin-guard";
import { useDeleteNewsAdminById, useGetNewsAdmin, usePatchNewsAdminById, usePostNewsAdmin } from "@/lib/api";
import { toast } from "@/lib/toast";
import { type AdminNewsItem, NewsFormDialog, type NewsFormValues } from "./components";

const PAGE_LIMIT = 20;

function formatDate(iso: string | null | undefined) {
	return iso ? iso.slice(0, 10) : "—";
}

function errorCodeFrom(error: unknown): string | undefined {
	if (!error || typeof error !== "object") return undefined;
	if ("data" in error && error.data && typeof error.data === "object" && "error" in error.data) {
		return String(error.data.error);
	}
	if ("error" in error && typeof error.error === "string") return error.error;
	return undefined;
}

const AdminNews = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.admin.news.title");
	const queryClient = useQueryClient();

	const [page, setPage] = useState(1);
	const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">("all");
	const [search, setSearch] = useState("");
	const [dialogOpen, setDialogOpen] = useState(false);
	const [editingItem, setEditingItem] = useState<AdminNewsItem | null>(null);
	const [pendingId, setPendingId] = useState<string | null>(null);

	const query = useGetNewsAdmin({
		query: {
			limit: PAGE_LIMIT,
			page,
			...(statusFilter === "all" ? {} : { status: statusFilter }),
		},
	});

	const invalidateNews = () => queryClient.invalidateQueries({ queryKey: ["News"] });

	const createMutation = usePostNewsAdmin({
		mutation: {
			onError: error => {
				const code = errorCodeFrom(error);
				toast.error(
					code ? t(`newsErrors.${code}`, { defaultValue: t("ui.failed") }) : t("ui.failed"),
				);
			},
			onSuccess: async () => {
				await invalidateNews();
				toast.success(t("aufklarung.admin.news.created"));
				setDialogOpen(false);
				setEditingItem(null);
			},
		},
	});

	const updateMutation = usePatchNewsAdminById({
		mutation: {
			onError: error => {
				const code = errorCodeFrom(error);
				toast.error(
					code ? t(`newsErrors.${code}`, { defaultValue: t("ui.failed") }) : t("ui.failed"),
				);
			},
			onSuccess: async () => {
				await invalidateNews();
			},
		},
	});

	const deleteMutation = useDeleteNewsAdminById({
		mutation: {
			onError: error => {
				const code = errorCodeFrom(error);
				toast.error(
					code ? t(`newsErrors.${code}`, { defaultValue: t("ui.failed") }) : t("ui.failed"),
				);
			},
			onSuccess: async () => {
				await invalidateNews();
				toast.success(t("aufklarung.admin.news.deleted"));
			},
		},
	});

	const items = query.data?.items ?? [];
	const pages = query.data?.pages ?? 1;
	const filtered = search.trim()
		? items.filter(item => item.title.toLowerCase().includes(search.trim().toLowerCase()))
		: items;

	const statusFilterOptions = [
		{ label: t("aufklarung.admin.news.allStatuses"), special: true, value: "all" },
		{ label: t("aufklarung.news.status.published", { defaultValue: "published" }), value: "published" },
		{ label: t("aufklarung.news.status.draft", { defaultValue: "draft" }), value: "draft" },
	];

	const handleSubmitForm = async (values: NewsFormValues) => {
		const payload = {
			body: values.body.trim(),
			featured: values.featured,
			pinned: values.pinned,
			slug: values.slug.trim() ? values.slug.trim() : null,
			status: values.status,
			summary: values.summary.trim() ? values.summary.trim() : null,
			title: values.title.trim(),
		};

		if (editingItem) {
			await updateMutation.mutateAsync({ body: payload, path: { id: editingItem.id } });
			toast.success(t("aufklarung.admin.news.updated"));
			setDialogOpen(false);
			setEditingItem(null);
		} else {
			await createMutation.mutateAsync({ body: payload });
		}
	};

	const handleToggleStatus = async (item: AdminNewsItem) => {
		const nextStatus = item.status === "published" ? "draft" : "published";
		setPendingId(item.id);
		try {
			await updateMutation.mutateAsync({ body: { status: nextStatus }, path: { id: item.id } });
			toast.success(
				nextStatus === "published"
					? t("aufklarung.admin.news.published")
					: t("aufklarung.admin.news.unpublished"),
			);
		} finally {
			setPendingId(null);
		}
	};

	const handleDelete = async (id: string) => {
		setPendingId(id);
		try {
			await deleteMutation.mutateAsync({ path: { id } });
		} finally {
			setPendingId(null);
		}
	};

	return (
		<>
			<AdminNav />
			<section className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
				<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
					<h1 className="text-xl font-bold">{t("aufklarung.admin.news.title")}</h1>
					<div className="flex flex-col gap-3 sm:flex-row sm:items-end">
						<div className="w-full sm:w-44">
							<span className="mb-1.5 block text-sm font-medium">
								{t("aufklarung.admin.news.statusFilter")}
							</span>
							<CustomSelect
								name="statusFilter"
								onChange={value => {
									setStatusFilter(value as "all" | "draft" | "published");
									setPage(1);
								}}
								options={statusFilterOptions}
								value={statusFilter}
							/>
						</div>
						<div className="w-full sm:w-64">
							<TextField
								id="admin-news-search"
								label={t("actions.search")}
								name="search"
								onValueChange={setSearch}
								placeholder={t("aufklarung.admin.news.searchPlaceholder")}
								value={search}
							/>
						</div>
						<Button
							className="cursor-pointer"
							onClick={() => {
								setEditingItem(null);
								setDialogOpen(true);
							}}
						>
							<LuPlus className="mr-1.5 size-4" />
							{t("aufklarung.admin.news.create")}
						</Button>
					</div>
				</div>

				{query.isPending ? (
					<div className="space-y-3">
						{Array.from({ length: 5 }).map((_, idx) => (
							<Skeleton className="h-12 w-full" key={idx} />
						))}
					</div>
				) : query.isError ? (
					<ErrorState title={t("aufklarung.admin.news.error")} />
				) : filtered.length === 0 ? (
					<EmptyState title={t("aufklarung.admin.news.empty")} />
				) : (
					<>
						<DataTable>
							<thead>
								<tr className="border-border border-b text-left">
									<th className="px-4 py-3">{t("aufklarung.admin.news.columnTitle")}</th>
									<th className="px-4 py-3">{t("aufklarung.admin.news.columnDate")}</th>
									<th className="px-4 py-3">{t("aufklarung.admin.news.columnStatus")}</th>
									<th className="px-4 py-3 text-right">
										{t("aufklarung.admin.news.columnActions")}
									</th>
								</tr>
							</thead>
							<tbody>
								{filtered.map(item => {
									const isRowPending = pendingId === item.id;
									return (
										<tr className="border-border border-b last:border-0" key={item.id}>
											<td className="px-4 py-3">
												<div className="flex flex-wrap items-center gap-2 font-medium">
													<span>#{item.number}</span>
													<span>{item.title}</span>
													{item.pinned && (
														<Badge variant="secondary">
															{t("aufklarung.admin.news.badgePinned")}
														</Badge>
													)}
													{item.featured && (
														<Badge variant="outline">
															{t("aufklarung.admin.news.badgeFeatured")}
														</Badge>
													)}
												</div>
											</td>
											<td className="text-muted-foreground px-4 py-3">
												<span className="inline-flex items-center gap-1.5">
													<FaCalendarAlt size={12} />
													{formatDate(item.publishedAt ?? item.createdAt)}
												</span>
											</td>
											<td className="px-4 py-3">
												<Badge
													variant={
														item.status === "published" ? "default" : "secondary"
													}
												>
													{t(`aufklarung.news.status.${item.status}`, {
														defaultValue: item.status,
													})}
												</Badge>
											</td>
											<td className="px-4 py-3">
												<ActionGroup>
													<Button
														className="cursor-pointer"
														disabled={isRowPending}
														onClick={() => handleToggleStatus(item)}
														size="sm"
														variant="outline"
													>
														{item.status === "published" ? (
															<>
																<LuEyeOff className="mr-1.5 size-3.5" />
																{t("aufklarung.admin.news.unpublish")}
															</>
														) : (
															<>
																<LuEye className="mr-1.5 size-3.5" />
																{t("aufklarung.admin.news.publish")}
															</>
														)}
													</Button>
													<Button
														className="cursor-pointer"
														disabled={isRowPending}
														onClick={() => {
															setEditingItem(item);
															setDialogOpen(true);
														}}
														size="sm"
														variant="outline"
													>
														<LuPencil className="mr-1.5 size-3.5" />
														{t("aufklarung.admin.news.edit")}
													</Button>
													<ConfirmActionButton
														className="cursor-pointer"
														confirmation={t(
															"aufklarung.admin.news.confirmDelete",
														)}
														disabled={isRowPending}
														onConfirm={() => handleDelete(item.id)}
														size="sm"
														variant="outline"
													>
														<LuTrash2 className="mr-1.5 size-3.5" />
														{t("aufklarung.admin.news.delete")}
													</ConfirmActionButton>
												</ActionGroup>
											</td>
										</tr>
									);
								})}
							</tbody>
						</DataTable>

						{pages > 1 && (
							<div className="flex items-center justify-between gap-4">
								<Button
									className="cursor-pointer"
									disabled={page <= 1}
									onClick={() => setPage(current => Math.max(1, current - 1))}
									variant="outline"
								>
									{t("aufklarung.news.previousPage")}
								</Button>
								<span className="text-muted-foreground text-sm">
									{t("aufklarung.news.pageOf", { page, pages })}
								</span>
								<Button
									className="cursor-pointer"
									disabled={page >= pages}
									onClick={() => setPage(current => Math.min(pages, current + 1))}
									variant="outline"
								>
									{t("aufklarung.news.nextPage")}
								</Button>
							</div>
						)}
					</>
				)}
			</section>

			<NewsFormDialog
				item={editingItem}
				onOpenChange={open => {
					setDialogOpen(open);
					if (!open) setEditingItem(null);
				}}
				onSubmit={handleSubmitForm}
				open={dialogOpen}
				pending={createMutation.isPending || updateMutation.isPending}
			/>
		</>
	);
};

export const Route = createFileRoute("/admin/news/")({
	beforeLoad: requireAdminBeforeLoad,
	component: AdminNews,
});
