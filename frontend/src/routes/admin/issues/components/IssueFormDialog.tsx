import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { DateField } from "@/components/ui/DateField";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { DialogBody } from "@/components/ui/DialogBody";
import { FormFieldRow } from "@/components/ui/FormFieldRow";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { RequiredMark } from "@/components/ui/RequiredMark";
import type { GetIssuesAdminStatus200 } from "@/lib/api/generated/api";

export type AdminIssueItem = GetIssuesAdminStatus200[number];

export interface IssueFormValues {
	coverUrl: string | null;
	description: string | null;
	isCurrent: boolean;
	issueLabel: string;
	number: number;
	publishedAt: string | null;
	subtitle: string | null;
	title: string;
	volume: number;
	year: number;
}

export interface IssueFormDialogProps {
	initial?: AdminIssueItem | null;
	isPending: boolean;
	onOpenChange: (open: boolean) => void;
	onSubmit: (values: IssueFormValues) => void;
	open: boolean;
}

export function IssueFormDialog({ initial, isPending, onOpenChange, onSubmit, open }: IssueFormDialogProps) {
	const { t } = useTranslation();
	const [number, setNumber] = useState("");
	const [volume, setVolume] = useState("");
	const [issueLabel, setIssueLabel] = useState("");
	const [year, setYear] = useState("");
	const [title, setTitle] = useState("");
	const [subtitle, setSubtitle] = useState("");
	const [description, setDescription] = useState("");
	const [coverUrl, setCoverUrl] = useState("");
	const [publishedDate, setPublishedDate] = useState("");
	const [isCurrent, setIsCurrent] = useState(false);

	useEffect(() => {
		if (!open) return;
		setNumber(initial ? String(initial.number) : "");
		setVolume(initial ? String(initial.volume) : "");
		setIssueLabel(initial?.issueLabel ?? "");
		setYear(initial ? String(initial.year) : String(new Date().getFullYear()));
		setTitle(initial?.title ?? "");
		setSubtitle(initial?.subtitle ?? "");
		setDescription(initial?.description ?? "");
		setCoverUrl(initial?.coverUrl ?? "");
		setPublishedDate(initial?.publishedAt ? initial.publishedAt.slice(0, 10) : "");
		setIsCurrent(initial?.isCurrent ?? false);
	}, [initial, open]);

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className="max-w-xl">
				<DialogHeader>
					<DialogTitle>
						{initial ? t("issue.admin.editIssue") : t("issue.admin.createIssue")}
					</DialogTitle>
				</DialogHeader>
				<form
					onSubmit={e => {
						e.preventDefault();
						const parsedNumber = Number.parseInt(number, 10);
						const parsedVolume = Number.parseInt(volume, 10);
						if (!Number.isFinite(parsedVolume)) return;
						const parsedYear = Number.parseInt(year, 10);
						if (
							!Number.isFinite(parsedNumber) ||
							!Number.isFinite(parsedVolume) ||
							!Number.isFinite(parsedYear) ||
							!issueLabel.trim() ||
							!title.trim()
						) {
							return;
						}
						onSubmit({
							coverUrl: coverUrl.trim() || null,
							description: description.trim() || null,
							isCurrent,
							issueLabel: issueLabel.trim(),
							number: parsedNumber,
							publishedAt: publishedDate
								? new Date(`${publishedDate}T00:00:00.000Z`).toISOString()
								: null,
							subtitle: subtitle.trim() || null,
							title: title.trim(),
							volume: parsedVolume,
							year: parsedYear,
						});
					}}
				>
					<DialogBody className="space-y-4">
						<FormFieldRow>
							<div className="space-y-1.5">
								<Label htmlFor="issue-number">
									<span>
										{t("issue.admin.number")} <RequiredMark />
									</span>
								</Label>
								<Input
									id="issue-number"
									inputMode="numeric"
									onChange={e => setNumber(e.currentTarget.value)}
									placeholder={t("issue.admin.numberPlaceholder")}
									required
									type="text"
									value={number}
								/>
							</div>
							<div className="space-y-1.5">
								<Label htmlFor="issue-volume">
									<span>
										{t("issue.admin.volume")} <RequiredMark />
									</span>
								</Label>
								<Input
									id="issue-volume"
									inputMode="numeric"
									onChange={e => setVolume(e.currentTarget.value)}
									placeholder={t("issue.admin.volumePlaceholder")}
									required
									type="text"
									value={volume}
								/>
							</div>
						</FormFieldRow>

						<FormFieldRow>
							<div className="space-y-1.5">
								<Label htmlFor="issue-label">
									<span>
										{t("issue.admin.issueLabel")} <RequiredMark />
									</span>
								</Label>
								<Input
									id="issue-label"
									onChange={e => setIssueLabel(e.currentTarget.value)}
									placeholder={t("issue.admin.issueLabelPlaceholder")}
									required
									type="text"
									value={issueLabel}
								/>
							</div>
							<div className="space-y-1.5">
								<Label htmlFor="issue-year">
									<span>
										{t("issue.admin.year")} <RequiredMark />
									</span>
								</Label>
								<Input
									id="issue-year"
									inputMode="numeric"
									onChange={e => setYear(e.currentTarget.value)}
									placeholder={t("issue.admin.yearPlaceholder")}
									required
									type="text"
									value={year}
								/>
							</div>
						</FormFieldRow>

						<div className="space-y-1.5">
							<Label htmlFor="issue-title">
								<span>
									{t("issue.admin.title")} <RequiredMark />
								</span>
							</Label>
							<Input
								id="issue-title"
								onChange={e => setTitle(e.currentTarget.value)}
								placeholder={t("issue.admin.titlePlaceholder")}
								required
								type="text"
								value={title}
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="issue-subtitle">{t("issue.admin.subtitle")}</Label>
							<Input
								id="issue-subtitle"
								onChange={e => setSubtitle(e.currentTarget.value)}
								placeholder={t("issue.admin.subtitlePlaceholder")}
								type="text"
								value={subtitle}
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="issue-cover">{t("issue.admin.coverUrl")}</Label>
							<Input
								id="issue-cover"
								onChange={e => setCoverUrl(e.currentTarget.value)}
								placeholder={t("issue.admin.coverUrlPlaceholder")}
								type="url"
								value={coverUrl}
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="issue-description">{t("issue.admin.description")}</Label>
							<textarea
								className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-20 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
								id="issue-description"
								onChange={e => setDescription(e.currentTarget.value)}
								placeholder={t("issue.admin.descriptionPlaceholder")}
								value={description}
							/>
						</div>

						<DateField
							label={t("issue.admin.publishedAt")}
							name="publishedAt"
							onValueChange={setPublishedDate}
							value={publishedDate}
						/>

						<div className="flex items-center gap-2 pt-1">
							<Checkbox
								checked={isCurrent}
								id="issue-is-current"
								onCheckedChange={checked => setIsCurrent(checked === true)}
							/>
							<Label className="cursor-pointer" htmlFor="issue-is-current">
								{t("issue.admin.isCurrent")}
							</Label>
						</div>
					</DialogBody>

					<DialogFooter>
						<Button onClick={() => onOpenChange(false)} type="button" variant="outline">
							{t("actions.cancel")}
						</Button>
						<Button disabled={isPending} type="submit">
							{t("ui.save")}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
