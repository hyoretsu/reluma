import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { DialogBody } from "@/components/ui/DialogBody";
import { FormFieldRow } from "@/components/ui/FormFieldRow";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { RequiredMark } from "@/components/ui/RequiredMark";
import type { GetIssuesAdminByKeyStatus200 } from "@/lib/api/generated/api";

export type AdminArticleItem = GetIssuesAdminByKeyStatus200["articles"][number];
export type ArticleSectionValue = "EDITORIAL" | "ARTICLES" | "INTERVIEWS" | "TRANSLATIONS" | "REVIEWS";

const SECTION_VALUES: ArticleSectionValue[] = [
	"EDITORIAL",
	"ARTICLES",
	"INTERVIEWS",
	"TRANSLATIONS",
	"REVIEWS",
];

export interface ArticleFormValues {
	abstract: string | null;
	authors: string[];
	doi: string | null;
	fullText: string | null;
	keywords: string[];
	pages: string | null;
	pdfUrl: string | null;
	position: number;
	section: ArticleSectionValue;
	title: string;
}

export interface ArticleFormDialogProps {
	initial?: AdminArticleItem | null;
	isPending: boolean;
	onOpenChange: (open: boolean) => void;
	onSubmit: (values: ArticleFormValues) => void;
	open: boolean;
}

export function ArticleFormDialog({
	initial,
	isPending,
	onOpenChange,
	onSubmit,
	open,
}: ArticleFormDialogProps) {
	const { t } = useTranslation();
	const [section, setSection] = useState<ArticleSectionValue>("ARTICLES");
	const [position, setPosition] = useState("0");
	const [title, setTitle] = useState("");
	const [authors, setAuthors] = useState("");
	const [pages, setPages] = useState("");
	const [doi, setDoi] = useState("");
	const [pdfUrl, setPdfUrl] = useState("");
	const [keywords, setKeywords] = useState("");
	const [abstract, setAbstract] = useState("");
	const [fullText, setFullText] = useState("");

	useEffect(() => {
		if (!open) return;
		setSection((initial?.section as ArticleSectionValue) ?? "ARTICLES");
		setPosition(initial ? String(initial.position) : "0");
		setTitle(initial?.title ?? "");
		setAuthors(initial?.authors.join(", ") ?? "");
		setPages(initial?.pages ?? "");
		setDoi(initial?.doi ?? "");
		setPdfUrl(initial?.pdfUrl ?? "");
		setKeywords("");
		setAbstract("");
		setFullText("");
	}, [initial, open]);

	const sectionOptions = SECTION_VALUES.map(value => ({
		label: t(`issue.section.${value}`, { defaultValue: value }),
		value,
	}));

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className="max-w-xl">
				<DialogHeader>
					<DialogTitle>
						{initial ? t("issue.admin.editArticle") : t("issue.admin.createArticle")}
					</DialogTitle>
				</DialogHeader>
				<form
					onSubmit={e => {
						e.preventDefault();
						const parsedAuthors = authors
							.split(",")
							.map(a => a.trim())
							.filter(Boolean);
						const parsedKeywords = keywords
							.split(",")
							.map(k => k.trim())
							.filter(Boolean);
						const parsedPosition = Number.parseInt(position, 10);
						if (!title.trim() || parsedAuthors.length === 0) return;

						onSubmit({
							abstract: abstract.trim() || null,
							authors: parsedAuthors,
							doi: doi.trim() || null,
							fullText: fullText.trim() || null,
							keywords: parsedKeywords,
							pages: pages.trim() || null,
							pdfUrl: pdfUrl.trim() || null,
							position:
								Number.isFinite(parsedPosition) && parsedPosition >= 0 ? parsedPosition : 0,
							section,
							title: title.trim(),
						});
					}}
				>
					<DialogBody className="space-y-4">
						<FormFieldRow>
							<div className="space-y-1.5">
								<div className="text-sm font-medium">{t("issue.admin.section")}</div>
								<CustomSelect
									onChange={v => setSection(v as ArticleSectionValue)}
									options={sectionOptions}
									value={section}
								/>
							</div>
							<div className="space-y-1.5">
								<Label htmlFor="article-position">{t("issue.admin.position")}</Label>
								<Input
									id="article-position"
									inputMode="numeric"
									onChange={e => setPosition(e.currentTarget.value)}
									placeholder={t("issue.admin.positionPlaceholder")}
									type="text"
									value={position}
								/>
							</div>
						</FormFieldRow>

						<div className="space-y-1.5">
							<Label htmlFor="article-title">
								<span>
									{t("issue.admin.title")} <RequiredMark />
								</span>
							</Label>
							<Input
								id="article-title"
								onChange={e => setTitle(e.currentTarget.value)}
								placeholder={t("issue.admin.titlePlaceholder")}
								required
								type="text"
								value={title}
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="article-authors">
								<span>
									{t("issue.admin.authors")} <RequiredMark />
								</span>
							</Label>
							<Input
								id="article-authors"
								onChange={e => setAuthors(e.currentTarget.value)}
								placeholder={t("issue.admin.authorsPlaceholder")}
								required
								type="text"
								value={authors}
							/>
						</div>

						<FormFieldRow>
							<div className="space-y-1.5">
								<Label htmlFor="article-pages">{t("issue.admin.pages")}</Label>
								<Input
									id="article-pages"
									onChange={e => setPages(e.currentTarget.value)}
									placeholder={t("issue.admin.pagesPlaceholder")}
									type="text"
									value={pages}
								/>
							</div>
							<div className="space-y-1.5">
								<Label htmlFor="article-doi">{t("issue.admin.doi")}</Label>
								<Input
									id="article-doi"
									onChange={e => setDoi(e.currentTarget.value)}
									placeholder={t("issue.admin.doiPlaceholder")}
									type="text"
									value={doi}
								/>
							</div>
						</FormFieldRow>

						<div className="space-y-1.5">
							<Label htmlFor="article-pdf">{t("issue.admin.pdfUrl")}</Label>
							<Input
								id="article-pdf"
								onChange={e => setPdfUrl(e.currentTarget.value)}
								placeholder={t("issue.admin.pdfUrlPlaceholder")}
								type="url"
								value={pdfUrl}
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="article-keywords">{t("issue.admin.keywords")}</Label>
							<Input
								id="article-keywords"
								onChange={e => setKeywords(e.currentTarget.value)}
								placeholder={t("issue.admin.keywordsPlaceholder")}
								type="text"
								value={keywords}
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="article-abstract">{t("issue.admin.abstract")}</Label>
							<textarea
								className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-20 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
								id="article-abstract"
								onChange={e => setAbstract(e.currentTarget.value)}
								placeholder={t("issue.admin.abstractPlaceholder")}
								value={abstract}
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="article-fulltext">{t("issue.admin.fullText")}</Label>
							<textarea
								className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-24 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
								id="article-fulltext"
								onChange={e => setFullText(e.currentTarget.value)}
								placeholder={t("issue.admin.fullTextPlaceholder")}
								value={fullText}
							/>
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
