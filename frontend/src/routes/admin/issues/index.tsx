import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuFileText, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import { formatIssueVolume } from "@/components/Issue/format-issue-volume";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmActionButton } from "@/components/ui/ConfirmActionButton";
import { requireAdminBeforeLoad } from "@/lib/admin-guard";
import {
	useDeleteIssuesByKey,
	useGetIssuesAdmin,
	usePatchIssuesByKey,
	usePostIssues,
} from "@/lib/api/generated/api";
import { showToast } from "@/stores";
import {
	type AdminIssueItem,
	IssueArticlesDialog,
	IssueFormDialog,
	type IssueFormValues,
} from "./components";

function extractErrorCode(error: unknown): string | undefined {
	if (!error || typeof error !== "object") return undefined;
	if ("data" in error && error.data && typeof error.data === "object" && "error" in error.data) {
		return String(error.data.error);
	}
	return undefined;
}

const AdminIssues = () => {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const [formOpen, setFormOpen] = useState(false);
	const [editing, setEditing] = useState<AdminIssueItem | null>(null);
	const [articlesIssue, setArticlesIssue] = useState<AdminIssueItem | null>(null);

	const { data, isError, isPending } = useGetIssuesAdmin();

	const invalidate = () => {
		void queryClient.invalidateQueries({ queryKey: ["Issues"] });
	};

	const onError = (error: unknown) => {
		const code = extractErrorCode(error);
		showToast(
			code ? t(`issue.errors.${code}`, { defaultValue: t("ui.failed") }) : t("ui.failed"),
			"negative",
		);
	};

	const createMutation = usePostIssues({
		mutation: {
			onError,
			onSuccess: () => {
				showToast(t("issue.admin.issueCreated"), "positive");
				setFormOpen(false);
				invalidate();
			},
		},
	});

	const updateMutation = usePatchIssuesByKey({
		mutation: {
			onError,
			onSuccess: () => {
				showToast(t("issue.admin.issueUpdated"), "positive");
				setFormOpen(false);
				setEditing(null);
				invalidate();
			},
		},
	});

	const deleteMutation = useDeleteIssuesByKey({
		mutation: {
			onError,
			onSuccess: () => {
				showToast(t("issue.admin.issueDeleted"), "positive");
				invalidate();
			},
		},
	});

	const handleSubmit = (values: IssueFormValues) => {
		if (editing) {
			updateMutation.mutate({
				body: values,
				path: { key: editing.id },
			});
			return;
		}
		createMutation.mutate({ body: values });
	};

	return (
		<section className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h1 className="text-2xl font-bold">{t("aufklarung.admin.issues.title")}</h1>
				<Button
					onClick={() => {
						setEditing(null);
						setFormOpen(true);
					}}
					type="button"
				>
					<LuPlus className="mr-1.5 h-4 w-4" />
					{t("issue.admin.createIssue")}
				</Button>
			</div>

			{isPending ? (
				<div className="space-y-3">
					<div className="bg-muted h-16 animate-pulse rounded-md" />
					<div className="bg-muted h-16 animate-pulse rounded-md" />
					<div className="bg-muted h-16 animate-pulse rounded-md" />
				</div>
			) : isError ? (
				<p className="text-destructive text-sm">{t("issue.loadError")}</p>
			) : !data || data.length === 0 ? (
				<p className="text-muted-foreground py-8 text-center text-sm">{t("issue.admin.empty")}</p>
			) : (
				<div className="divide-border divide-y rounded-md border">
					{data.map(issue => (
						<div
							className="flex flex-wrap items-center justify-between gap-4 px-4 py-3"
							key={issue.id}
						>
							<div className="min-w-0 flex-1 space-y-1">
								<div className="flex flex-wrap items-center gap-2">
									<span className="font-semibold">
										#{issue.number} · {issue.title}
									</span>
									{issue.isCurrent ? (
										<Badge variant="default">{t("issue.admin.currentBadge")}</Badge>
									) : null}
									<Badge variant={issue.publishedAt ? "secondary" : "outline"}>
										{issue.publishedAt
											? t("issue.admin.publishedBadge")
											: t("issue.admin.draftBadge")}
									</Badge>
								</div>
								<p className="text-muted-foreground text-xs">
									{formatIssueVolume(issue)} · {t("issue.admin.articleCount")}:{" "}
									{issue.articleCount}
								</p>
							</div>

							<div className="flex items-center gap-2">
								<Button
									onClick={() => setArticlesIssue(issue)}
									size="sm"
									type="button"
									variant="outline"
								>
									<LuFileText className="mr-1.5 h-4 w-4" />
									{t("issue.admin.manageArticles")}
								</Button>
								<Button
									aria-label={t("issue.admin.edit")}
									onClick={() => {
										setEditing(issue);
										setFormOpen(true);
									}}
									size="icon"
									type="button"
									variant="outline"
								>
									<LuPencil className="h-4 w-4" />
								</Button>
								<ConfirmActionButton
									aria-label={t("issue.admin.delete")}
									confirmation={t("ui.confirm")}
									disabled={deleteMutation.isPending}
									onConfirm={() => deleteMutation.mutate({ path: { key: issue.id } })}
									size="icon"
									variant="outline"
								>
									<LuTrash2 className="h-4 w-4" />
								</ConfirmActionButton>
							</div>
						</div>
					))}
				</div>
			)}

			<IssueFormDialog
				initial={editing}
				isPending={createMutation.isPending || updateMutation.isPending}
				onOpenChange={setFormOpen}
				onSubmit={handleSubmit}
				open={formOpen}
			/>

			<IssueArticlesDialog
				issueId={articlesIssue?.id ?? null}
				issueTitle={articlesIssue?.title ?? ""}
				onOpenChange={open => {
					if (!open) setArticlesIssue(null);
				}}
				open={Boolean(articlesIssue)}
			/>
		</section>
	);
};

export const Route = createFileRoute("/admin/issues/")({
	beforeLoad: requireAdminBeforeLoad,
	component: AdminIssues,
});
