import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmActionButton } from "@/components/ui/ConfirmActionButton";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { DialogBody } from "@/components/ui/DialogBody";
import {
	useDeleteIssuesByKeyArticlesByArticleId,
	useGetIssuesAdminByKey,
	usePatchIssuesByKeyArticlesByArticleId,
	usePostIssuesByKeyArticles,
} from "@/lib/api/generated/api";
import { showToast } from "@/stores";
import { type AdminArticleItem, ArticleFormDialog, type ArticleFormValues } from "./ArticleFormDialog";

function extractErrorCode(error: unknown): string | undefined {
	if (!error || typeof error !== "object") return undefined;
	if ("data" in error && error.data && typeof error.data === "object" && "error" in error.data) {
		return String(error.data.error);
	}
	return undefined;
}

export interface IssueArticlesDialogProps {
	issueId: string | null;
	issueTitle: string;
	onOpenChange: (open: boolean) => void;
	open: boolean;
}

export function IssueArticlesDialog({ issueId, issueTitle, onOpenChange, open }: IssueArticlesDialogProps) {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const [formOpen, setFormOpen] = useState(false);
	const [editing, setEditing] = useState<AdminArticleItem | null>(null);

	const { data, isPending } = useGetIssuesAdminByKey(
		{ path: { key: issueId ?? "" } },
		{ query: { enabled: open && Boolean(issueId) } },
	);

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

	const createMutation = usePostIssuesByKeyArticles({
		mutation: {
			onError,
			onSuccess: () => {
				showToast(t("issue.admin.articleCreated"), "positive");
				setFormOpen(false);
				invalidate();
			},
		},
	});

	const updateMutation = usePatchIssuesByKeyArticlesByArticleId({
		mutation: {
			onError,
			onSuccess: () => {
				showToast(t("issue.admin.articleUpdated"), "positive");
				setFormOpen(false);
				setEditing(null);
				invalidate();
			},
		},
	});

	const deleteMutation = useDeleteIssuesByKeyArticlesByArticleId({
		mutation: {
			onError,
			onSuccess: () => {
				showToast(t("issue.admin.articleDeleted"), "positive");
				invalidate();
			},
		},
	});

	const handleSubmit = (values: ArticleFormValues) => {
		if (!issueId) return;
		if (editing) {
			updateMutation.mutate({
				body: values,
				path: { articleId: editing.id, key: issueId },
			});
			return;
		}
		createMutation.mutate({
			body: values,
			path: { key: issueId },
		});
	};

	return (
		<>
			<Dialog onOpenChange={onOpenChange} open={open}>
				<DialogContent className="max-w-3xl">
					<DialogHeader>
						<DialogTitle>
							{t("issue.admin.articlesHeading")}: {issueTitle}
						</DialogTitle>
					</DialogHeader>
					<DialogBody className="space-y-4">
						<div className="flex justify-end">
							<Button
								onClick={() => {
									setEditing(null);
									setFormOpen(true);
								}}
								size="sm"
								type="button"
							>
								<LuPlus className="mr-1.5 h-4 w-4" />
								{t("issue.admin.addArticle")}
							</Button>
						</div>

						{isPending ? (
							<div className="space-y-2">
								<div className="bg-muted h-12 animate-pulse rounded" />
								<div className="bg-muted h-12 animate-pulse rounded" />
							</div>
						) : !data || data.articles.length === 0 ? (
							<p className="text-muted-foreground py-6 text-center text-sm">
								{t("issue.admin.emptyArticles")}
							</p>
						) : (
							<div className="divide-border divide-y rounded-md border">
								{data.articles.map(article => (
									<div
										className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
										key={article.id}
									>
										<div className="min-w-0 flex-1 space-y-1">
											<div className="flex flex-wrap items-center gap-2">
												<Badge variant="secondary">
													{t(`issue.section.${article.section}`, {
														defaultValue: article.section,
													})}
												</Badge>
												<span className="truncate font-medium">{article.title}</span>
											</div>
											<p className="text-muted-foreground text-xs">
												{article.authors.join(", ")}
												{article.pages ? ` · ${article.pages}` : ""}
											</p>
										</div>

										<div className="flex items-center gap-2">
											<Button
												aria-label={t("issue.admin.edit")}
												onClick={() => {
													setEditing(article);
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
												onConfirm={() => {
													if (!issueId) return;
													deleteMutation.mutate({
														path: { articleId: article.id, key: issueId },
													});
												}}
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
					</DialogBody>
					<DialogFooter>
						<Button onClick={() => onOpenChange(false)} type="button" variant="outline">
							{t("ui.close")}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<ArticleFormDialog
				initial={editing}
				isPending={createMutation.isPending || updateMutation.isPending}
				onOpenChange={setFormOpen}
				onSubmit={handleSubmit}
				open={formOpen}
			/>
		</>
	);
}
