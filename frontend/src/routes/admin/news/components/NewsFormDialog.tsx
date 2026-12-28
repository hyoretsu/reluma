import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { DialogBody } from "@/components/ui/DialogBody";
import { RequiredMark } from "@/components/ui/RequiredMark";
import { TextField } from "@/components/ui/TextField";
import { useDebouncedInput } from "@/hooks/use-debounced-input";
import type { GetNewsAdminStatus200 } from "@/lib/api";

export type AdminNewsItem = GetNewsAdminStatus200["items"][number];

export interface NewsFormValues {
	body: string;
	featured: boolean;
	pinned: boolean;
	slug: string;
	status: "draft" | "published";
	summary: string;
	title: string;
}

const emptyValues: NewsFormValues = {
	body: "",
	featured: false,
	pinned: false,
	slug: "",
	status: "draft",
	summary: "",
	title: "",
};

function valuesFromItem(item: AdminNewsItem | null): NewsFormValues {
	if (!item) return emptyValues;
	return {
		body: item.body,
		featured: item.featured,
		pinned: item.pinned,
		slug: item.slug ?? "",
		status: item.status,
		summary: item.summary ?? "",
		title: item.title,
	};
}

export function NewsFormDialog({
	item,
	onOpenChange,
	onSubmit,
	open,
	pending,
}: {
	item: AdminNewsItem | null;
	onOpenChange: (open: boolean) => void;
	onSubmit: (values: NewsFormValues) => Promise<void> | void;
	open: boolean;
	pending: boolean;
}) {
	const { t } = useTranslation();
	const bodyId = useId();
	const summaryId = useId();
	const pinnedId = useId();
	const featuredId = useId();

	const [form, setForm] = useState<NewsFormValues>(() => valuesFromItem(item));
	const [localSummary, setLocalSummary, flushSummary] = useDebouncedInput(form.summary, value =>
		setForm(prev => ({ ...prev, summary: value })),
	);
	const [localBody, setLocalBody, flushBody] = useDebouncedInput(form.body, value =>
		setForm(prev => ({ ...prev, body: value })),
	);

	useEffect(() => {
		if (open) {
			const next = valuesFromItem(item);
			setForm(next);
			setLocalSummary(next.summary);
			setLocalBody(next.body);
		}
	}, [item, open, setLocalBody, setLocalSummary]);

	const statusOptions = [
		{ label: t("aufklarung.news.status.draft", { defaultValue: "draft" }), value: "draft" },
		{ label: t("aufklarung.news.status.published", { defaultValue: "published" }), value: "published" },
	];

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className="sm:max-w-xl">
				<DialogHeader>
					<DialogTitle>
						{item ? t("aufklarung.admin.news.editTitle") : t("aufklarung.admin.news.createTitle")}
					</DialogTitle>
				</DialogHeader>
				<form
					className="flex min-h-0 flex-1 flex-col gap-4"
					onSubmit={async event => {
						event.preventDefault();
						flushSummary();
						flushBody();
						const submitted: NewsFormValues = {
							...form,
							body: localBody,
							summary: localSummary,
						};
						if (!submitted.title.trim() || !submitted.body.trim()) return;
						await onSubmit(submitted);
					}}
				>
					<DialogBody className="space-y-4">
						<TextField
							label={t("aufklarung.admin.news.fieldTitle")}
							name="title"
							onValueChange={value => setForm(prev => ({ ...prev, title: value }))}
							placeholder={t("aufklarung.admin.news.fieldTitlePlaceholder")}
							required
							value={form.title}
						/>

						<TextField
							label={t("aufklarung.admin.news.fieldSlug")}
							name="slug"
							onValueChange={value => setForm(prev => ({ ...prev, slug: value }))}
							placeholder={t("aufklarung.admin.news.fieldSlugPlaceholder")}
							value={form.slug}
						/>

						<div className="grid min-w-0 gap-2">
							<label htmlFor={summaryId}>{t("aufklarung.admin.news.fieldSummary")}</label>
							<textarea
								className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-20 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
								id={summaryId}
								name="summary"
								onBlur={flushSummary}
								onChange={event => setLocalSummary(event.currentTarget.value)}
								placeholder={t("aufklarung.admin.news.fieldSummaryPlaceholder")}
								rows={2}
								value={localSummary}
							/>
						</div>

						<div className="grid min-w-0 gap-2">
							<label htmlFor={bodyId}>
								<span>
									{t("aufklarung.admin.news.fieldBody")} <RequiredMark />
								</span>
							</label>
							<textarea
								className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-36 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
								id={bodyId}
								name="body"
								onBlur={flushBody}
								onChange={event => setLocalBody(event.currentTarget.value)}
								placeholder={t("aufklarung.admin.news.fieldBodyPlaceholder")}
								required
								rows={6}
								value={localBody}
							/>
						</div>

						<div className="grid min-w-0 gap-2">
							<span className="text-sm font-medium">
								{t("aufklarung.admin.news.fieldStatus")}
							</span>
							<CustomSelect
								name="status"
								onChange={value =>
									setForm(prev => ({ ...prev, status: value as "draft" | "published" }))
								}
								options={statusOptions}
								value={form.status}
							/>
						</div>

						<div className="flex flex-wrap gap-6 pt-1">
							<div className="flex items-center gap-2">
								<Checkbox
									checked={form.pinned}
									id={pinnedId}
									onCheckedChange={checked =>
										setForm(prev => ({ ...prev, pinned: Boolean(checked) }))
									}
								/>
								<label className="cursor-pointer text-sm" htmlFor={pinnedId}>
									{t("aufklarung.admin.news.fieldPinned")}
								</label>
							</div>
							<div className="flex items-center gap-2">
								<Checkbox
									checked={form.featured}
									id={featuredId}
									onCheckedChange={checked =>
										setForm(prev => ({ ...prev, featured: Boolean(checked) }))
									}
								/>
								<label className="cursor-pointer text-sm" htmlFor={featuredId}>
									{t("aufklarung.admin.news.fieldFeatured")}
								</label>
							</div>
						</div>
					</DialogBody>

					<DialogFooter>
						<Button
							className="cursor-pointer"
							disabled={pending}
							onClick={() => onOpenChange(false)}
							type="button"
							variant="outline"
						>
							{t("aufklarung.admin.news.discard")}
						</Button>
						<Button className="cursor-pointer" disabled={pending} type="submit">
							{t("aufklarung.admin.news.save")}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
