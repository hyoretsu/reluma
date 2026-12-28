import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import PDFDocument from "pdfkit";

export interface ApcPaymentConfig {
	beneficiaryNote?: string;
	paypalUrl?: string;
	swift?: {
		beneficiary: string;
		beneficiaryBank: string;
		beneficiaryBankAddress: string;
		iban: string;
		intermediaryBank?: string;
		intermediaryBankAddress?: string;
		transferCharges?: string;
	};
	terms?: string[];
	wiseUrl?: string;
}

export interface OfficialDocumentPdfInput {
	amountCents?: number | null;
	authorAddress?: string | null;
	authorAffiliation: string;
	authorEmail: string;
	authorName: string;
	authorOrcid?: string | null;
	coauthorNames: string[];
	contactEmail: string;
	currency?: string | null;
	decidedAt?: Date | null;
	documentCode: string;
	doiPrefix?: string | null;
	dueAt?: Date | null;
	editorInChiefName: string;
	editorInChiefSignaturePath?: string | null;
	issuedAt: Date;
	issnOnline?: string | null;
	issnPrint?: string | null;
	journalLocation: string;
	journalName: string;
	journalSiteUrl: string;
	journalStampPath?: string | null;
	logoPath?: string | null;
	managingEditorName?: string | null;
	managingEditorSignaturePath?: string | null;
	paymentConfig?: ApcPaymentConfig | null;
	submissionNumber: number;
	targetIssue?: string | null;
	targetVolume?: string | null;
	targetYear?: number | null;
	title: string;
	type: "ACC" | "APC" | "REC" | "PUB";
	waiverCents?: number | null;
}

const ACCENT_ORANGE = "#D97706";
const TEXT_DARK = "#1F2937";
const TEXT_MUTED = "#4B5563";
const BORDER_LIGHT = "#D1D5DB";
const HEADER_BG = "#F3F4F6";

const DEFAULT_STAMP_PATH = resolve(import.meta.dir, "../../../../../../branding/defaults/stamp.png");

function formatLongDate(date: Date, style: "us" | "intl" = "us"): string {
	const months = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December",
	];
	const month = months[date.getUTCMonth()] ?? "January";
	const day = date.getUTCDate();
	const year = date.getUTCFullYear();
	return style === "intl" ? `${day} ${month} ${year}` : `${month} ${day}, ${year}`;
}

function formatMoney(cents: number | null | undefined): string {
	const value = (cents ?? 0) / 100;
	return value.toFixed(2);
}

async function loadImageBuffer(pathOrUrl: string | null | undefined): Promise<Buffer | null> {
	if (!pathOrUrl) return null;
	try {
		if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
			const res = await fetch(pathOrUrl);
			if (!res.ok) return null;
			return Buffer.from(await res.arrayBuffer());
		}
		return await readFile(pathOrUrl);
	} catch {
		return null;
	}
}

function drawKeyValueTable(
	doc: PDFKit.PDFDocument,
	headers: [string, string],
	rows: [string, string][],
	col1Width = 175,
) {
	const startX = doc.page.margins.left;
	const tableWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
	const col2Width = tableWidth - col1Width;
	const padX = 8;
	const padY = 6;

	const drawRow = (left: string, right: string, isHeader: boolean, isBold = false) => {
		const font = isHeader || isBold ? "Helvetica-Bold" : "Helvetica";
		doc.font(font).fontSize(9.5);
		const h1 = doc.heightOfString(left, { width: col1Width - padX * 2 });
		const h2 = doc.heightOfString(right, { width: col2Width - padX * 2 });
		const rowHeight = Math.max(h1, h2) + padY * 2;

		if (doc.y + rowHeight > doc.page.height - doc.page.margins.bottom - 20) {
			doc.addPage();
		}

		const y = doc.y;
		if (isHeader) {
			doc.rect(startX, y, tableWidth, rowHeight).fill(HEADER_BG);
		}
		doc.rect(startX, y, col1Width, rowHeight).strokeColor(BORDER_LIGHT).lineWidth(0.5).stroke();
		doc.rect(startX + col1Width, y, col2Width, rowHeight)
			.strokeColor(BORDER_LIGHT)
			.lineWidth(0.5)
			.stroke();

		doc.fillColor(isHeader ? TEXT_MUTED : TEXT_DARK);
		doc.font(font).fontSize(9.5);
		doc.text(left, startX + padX, y + padY, { width: col1Width - padX * 2 });
		doc.text(right, startX + col1Width + padX, y + padY, { width: col2Width - padX * 2 });
		doc.y = y + rowHeight;
	};

	drawRow(headers[0], headers[1], true);
	for (const [k, v] of rows) {
		drawRow(k, v, false, k === "Total due");
	}
	doc.moveDown(0.8);
}

function addPageFooters(doc: PDFKit.PDFDocument) {
	const range = doc.bufferedPageRange();
	for (let i = 0; i < range.count; i++) {
		doc.switchToPage(range.start + i);
		doc.font("Helvetica")
			.fontSize(8.5)
			.fillColor(TEXT_MUTED)
			.text(`${i + 1} / ${range.count}`, doc.page.margins.left, doc.page.height - 32, {
				align: "right",
				width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
			});
	}
}

export async function generateOfficialDocumentPdf(input: OfficialDocumentPdfInput): Promise<Buffer> {
	const [logoBuf, stampBuf, eicSigBuf, meSigBuf] = await Promise.all([
		loadImageBuffer(input.logoPath),
		loadImageBuffer(input.journalStampPath ?? DEFAULT_STAMP_PATH),
		loadImageBuffer(input.editorInChiefSignaturePath),
		loadImageBuffer(input.managingEditorSignaturePath),
	]);

	return new Promise<Buffer>((resolvePdf, rejectPdf) => {
		const doc = new PDFDocument({
			bufferPages: true,
			margin: 54,
			size: "A4",
		});
		const chunks: Uint8Array[] = [];
		doc.on("data", chunk => chunks.push(chunk));
		doc.on("end", () => resolvePdf(Buffer.concat(chunks)));
		doc.on("error", rejectPdf);

		const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
		const allAuthors = [input.authorName, ...input.coauthorNames].join(", ");

		if (logoBuf) {
			try {
				doc.image(logoBuf, doc.page.margins.left, doc.y, { fit: [180, 64] });
				doc.moveDown(4.5);
			} catch {
				// Ignore invalid image formats
			}
		}

		if (input.type === "ACC" || input.type === "PUB") {
			const heading = input.type === "PUB" ? "Certificate of Publication" : "Letter of Acceptance";
			const contentLine =
				input.type === "PUB"
					? "Certificate of publication"
					: "Certificate of acceptance for publication";

			doc.font("Times-Roman").fontSize(22).fillColor(ACCENT_ORANGE).text(heading);
			doc.moveDown(0.5);

			doc.font("Helvetica")
				.fontSize(10.5)
				.fillColor(TEXT_DARK)
				.text(`${input.journalLocation}, ${formatLongDate(input.issuedAt, "us")}`, {
					align: "right",
				});
			doc.moveDown(0.8);

			doc.font("Helvetica-Bold").fontSize(10.5).text(`Memo ${input.documentCode}`);
			doc.moveDown(0.6);

			doc.font("Helvetica-Bold").text("Content: ", { continued: true });
			doc.font("Helvetica").text(contentLine);
			doc.moveDown(0.6);

			doc.font("Helvetica").text(`Dear ${input.authorName},`);
			doc.moveDown(0.6);

			const issnPart = input.issnOnline ? `, ISSN ${input.issnOnline},` : ",";
			doc.font("Helvetica-BoldOblique").text(input.journalName, { continued: true });
			doc.font("Helvetica").text(issnPart);
			doc.moveDown(1.2);

			doc.font("Times-Roman").fontSize(15).fillColor(ACCENT_ORANGE).text("Certifies that:");
			doc.moveDown(0.6);

			const volumeText =
				input.targetVolume && input.targetIssue && input.targetYear
					? ` in Volume ${input.targetVolume}, Issue ${input.targetIssue}, ${input.targetYear}`
					: input.targetYear
						? ` in ${input.targetYear}`
						: "";
			const verb = input.type === "PUB" ? "has been PUBLISHED" : "has been ACCEPTED for publication";

			doc.font("Helvetica").fontSize(10.5).fillColor(TEXT_DARK);
			doc.text("The article “", { continued: true, lineGap: 4 });
			doc.font("Helvetica-BoldOblique").text(input.title, { continued: true });
			doc.font("Helvetica").text(`” (Submission ID ${input.submissionNumber}), authored by `, {
				continued: true,
			});
			doc.font("Helvetica-BoldOblique").text(allAuthors, { continued: true });
			doc.font("Helvetica").text(`, ${verb}${volumeText}, and will be available at `, {
				continued: true,
			});
			doc.fillColor("#1D4ED8").text(input.journalSiteUrl, {
				continued: true,
				link: input.journalSiteUrl,
				underline: true,
			});
			doc.fillColor(TEXT_DARK).text(
				". We are grateful for your valuable contribution and look forward to your future contributions.",
				{ underline: false },
			);
			doc.moveDown(1);

			doc.font("Helvetica").text("Regards,");
			doc.moveDown(0.6);

			if (eicSigBuf) {
				try {
					doc.image(eicSigBuf, doc.page.margins.left, doc.y, { fit: [130, 56] });
					doc.y += 60;
				} catch {
					doc.moveDown(2);
				}
			} else {
				doc.moveDown(2);
			}

			doc.font("Helvetica-Oblique")
				.fontSize(10.5)
				.fillColor(TEXT_DARK)
				.text(`${input.editorInChiefName}, Editor-in-Chief`);
			doc.moveDown(1);

			if (stampBuf) {
				try {
					doc.image(stampBuf, doc.page.margins.left, doc.y, { fit: [108, 108] });
				} catch {
					// Ignore invalid stamp image
				}
			}
		} else {
			// APC Invoice or Payment Receipt (REC)
			const isReceipt = input.type === "REC";
			const heading = isReceipt ? "Payment Receipt" : "Article Processing Charge Invoice";
			const currency = input.currency || "USD";
			const amountCents = input.amountCents ?? 0;
			const waiverCents = input.waiverCents ?? 0;
			const totalCents = Math.max(0, amountCents - waiverCents);

			doc.font("Times-Roman").fontSize(22).fillColor(ACCENT_ORANGE).text(heading);
			doc.moveDown(0.4);

			const metaParts = [
				input.issnOnline ? `e-ISSN ${input.issnOnline}` : null,
				input.issnPrint ? `p-ISSN ${input.issnPrint}` : null,
				input.doiPrefix ? `DOI ${input.doiPrefix}` : null,
				input.journalLocation,
				input.contactEmail,
				input.journalSiteUrl,
			].filter(Boolean);

			doc.font("Helvetica-Bold")
				.fontSize(9.5)
				.fillColor(TEXT_DARK)
				.text(input.journalName, { continued: true });
			doc.font("Helvetica").text(` · ${metaParts.join(" · ")}`);
			doc.moveDown(1.2);

			doc.font("Times-Roman")
				.fontSize(15)
				.fillColor(ACCENT_ORANGE)
				.text(isReceipt ? "Receipt details" : "Invoice details");
			doc.moveDown(0.5);

			const detailRows: [string, string][] = [
				[isReceipt ? "Receipt number" : "Invoice number", input.documentCode],
				["Issue date", formatLongDate(input.issuedAt, "intl")],
			];
			if (input.dueAt && !isReceipt) {
				detailRows.push(["Due date", formatLongDate(input.dueAt, "intl")]);
			}
			detailRows.push(["Billed to", input.authorName], ["Affiliation", input.authorAffiliation]);
			if (input.authorAddress) detailRows.push(["Address", input.authorAddress]);
			detailRows.push(["Email", input.authorEmail]);
			if (input.authorOrcid) detailRows.push(["ORCID", input.authorOrcid]);

			drawKeyValueTable(doc, ["Field", "Details"], detailRows);

			doc.font("Times-Roman")
				.fontSize(15)
				.fillColor(ACCENT_ORANGE)
				.text(isReceipt ? "Amount paid" : "Amount due");
			doc.moveDown(0.4);
			doc.font("Helvetica")
				.fontSize(10)
				.fillColor(TEXT_DARK)
				.text("This charge covers the publication of the accepted manuscript below.");
			doc.moveDown(0.6);

			const manuscriptRows: [string, string][] = [
				["Title", input.title],
				["Submission ID", String(input.submissionNumber)],
				["Author(s)", allAuthors],
				[
					"Editorial decision",
					input.decidedAt
						? `Accepted on ${formatLongDate(input.decidedAt, "intl")}`
						: `Accepted on ${formatLongDate(input.issuedAt, "intl")}`,
				],
			];
			drawKeyValueTable(doc, ["Manuscript", "Details"], manuscriptRows);

			drawKeyValueTable(
				doc,
				["Description", `Amount (${currency})`],
				[
					["Article Processing Charge (APC), one article", formatMoney(amountCents)],
					["Waiver granted", formatMoney(waiverCents)],
					["Total due", formatMoney(totalCents)],
				],
				contentWidth - 130,
			);

			const payment = input.paymentConfig;
			if (!isReceipt && payment) {
				doc.font("Times-Roman").fontSize(15).fillColor(ACCENT_ORANGE).text("Payment instructions");
				doc.moveDown(0.4);
				doc.font("Helvetica")
					.fontSize(10)
					.fillColor(TEXT_DARK)
					.text(
						`Please pay in ${currency} by one of the methods below and quote the invoice number as the payment reference.`,
					);
				doc.moveDown(0.5);

				let optionIndex = 1;
				if (payment.wiseUrl) {
					doc.font("Helvetica-Bold").text(`Option ${optionIndex++} - Wise: `, { continued: true });
					doc.font("Helvetica")
						.fillColor("#1D4ED8")
						.text(payment.wiseUrl, { link: payment.wiseUrl, underline: true });
					doc.fillColor(TEXT_DARK).moveDown(0.5);
				}

				if (payment.swift) {
					doc.font("Helvetica-Bold").text(
						`Option ${optionIndex++} - International wire transfer (SWIFT)`,
					);
					doc.moveDown(0.4);
					const swiftRows: [string, string][] = [
						["Beneficiary (field 59)", payment.swift.beneficiary],
						["IBAN / account", payment.swift.iban],
						["Beneficiary bank (field 57)", payment.swift.beneficiaryBank],
						["Beneficiary bank address", payment.swift.beneficiaryBankAddress],
					];
					if (payment.swift.intermediaryBank) {
						swiftRows.push(["Intermediary bank (field 56)", payment.swift.intermediaryBank]);
					}
					if (payment.swift.intermediaryBankAddress) {
						swiftRows.push(["Intermediary bank address", payment.swift.intermediaryBankAddress]);
					}
					swiftRows.push(
						["Payment reference", input.documentCode],
						["Transfer charges", payment.swift.transferCharges ?? "OUR (paid by the sender)"],
					);
					drawKeyValueTable(doc, ["Field", "Details"], swiftRows);
				}

				if (payment.paypalUrl) {
					doc.font("Helvetica-Bold").text(`Option ${optionIndex++} - PayPal: `, {
						continued: true,
					});
					doc.font("Helvetica")
						.fillColor("#1D4ED8")
						.text(payment.paypalUrl, { link: payment.paypalUrl, underline: true });
					doc.fillColor(TEXT_DARK).moveDown(0.6);
				}

				if (payment.beneficiaryNote) {
					doc.font("Helvetica-Bold").text("About the beneficiary. ", { continued: true });
					doc.font("Helvetica").text(payment.beneficiaryNote);
					doc.moveDown(1);
				}
			}

			// Terms section
			const terms = payment?.terms ?? [
				`Issuer. ${input.journalName} is editorially and financially independent. This invoice is issued by its editorial team.`,
				"When the APC applies. Submission and peer review are free of charge. The APC applies only after acceptance, if the author chooses to proceed with publication.",
				`Waivers. Before paying, authors may request a partial reduction of the APC by emailing ${input.contactEmail} and stating their reasons. Requests require the Editor-in-Chief's approval. If approved, a revised invoice is issued with the new amount.`,
				"Confirmation. The journal issues a payment receipt once the funds arrive.",
			];

			if (doc.y > doc.page.height - 260) {
				doc.addPage();
			}

			doc.font("Times-Roman").fontSize(15).fillColor(ACCENT_ORANGE).text("Terms");
			doc.moveDown(0.5);
			doc.font("Helvetica").fontSize(9.5).fillColor(TEXT_DARK);
			for (const term of terms) {
				doc.text(`• ${term}`, { indent: 8, lineGap: 2 });
				doc.moveDown(0.35);
			}
			doc.moveDown(0.8);

			// Authorisation block
			doc.font("Times-Roman").fontSize(15).fillColor(ACCENT_ORANGE).text("Authorisation");
			doc.moveDown(0.5);

			const authStartX = doc.page.margins.left;
			const colA = 110;
			const colB = (contentWidth - colA) / 2;
			const authY = doc.y;
			const dateStr = formatLongDate(input.issuedAt, "intl");

			// Header row
			doc.rect(authStartX, authY, contentWidth, 24).fill(HEADER_BG);
			doc.rect(authStartX, authY, colA, 24).strokeColor(BORDER_LIGHT).lineWidth(0.5).stroke();
			doc.rect(authStartX + colA, authY, colB, 24).stroke();
			doc.rect(authStartX + colA + colB, authY, colB, 24).stroke();
			doc.fillColor(TEXT_MUTED).font("Helvetica-Bold").fontSize(9.5);
			doc.text("For the journal", authStartX + 8, authY + 7);
			doc.text("Editor-in-Chief", authStartX + colA + 8, authY + 7);
			doc.text("Managing Editor", authStartX + colA + colB + 8, authY + 7);

			// Name row
			const nameY = authY + 24;
			doc.rect(authStartX, nameY, colA, 24).stroke();
			doc.rect(authStartX + colA, nameY, colB, 24).stroke();
			doc.rect(authStartX + colA + colB, nameY, colB, 24).stroke();
			doc.fillColor(TEXT_DARK).font("Helvetica").fontSize(9.5);
			doc.text("Name", authStartX + 8, nameY + 7);
			doc.text(input.editorInChiefName, authStartX + colA + 8, nameY + 7, { width: colB - 16 });
			doc.text(input.managingEditorName ?? "—", authStartX + colA + colB + 8, nameY + 7, {
				width: colB - 16,
			});

			// Signature row
			const sigY = nameY + 24;
			const sigH = 60;
			doc.rect(authStartX, sigY, colA, sigH).stroke();
			doc.rect(authStartX + colA, sigY, colB, sigH).stroke();
			doc.rect(authStartX + colA + colB, sigY, colB, sigH).stroke();
			doc.text("Signature", authStartX + 8, sigY + 7);
			if (eicSigBuf) {
				try {
					doc.image(eicSigBuf, authStartX + colA + 8, sigY + 6, { fit: [colB - 16, sigH - 12] });
				} catch {
					// Ignore invalid signature image
				}
			}
			if (meSigBuf) {
				try {
					doc.image(meSigBuf, authStartX + colA + colB + 8, sigY + 6, {
						fit: [colB - 16, sigH - 12],
					});
				} catch {
					// Ignore invalid signature image
				}
			}

			// Date row
			const dateY = sigY + sigH;
			doc.rect(authStartX, dateY, colA, 24).stroke();
			doc.rect(authStartX + colA, dateY, colB, 24).stroke();
			doc.rect(authStartX + colA + colB, dateY, colB, 24).stroke();
			doc.text("Date", authStartX + 8, dateY + 7);
			doc.text(dateStr, authStartX + colA + 8, dateY + 7);
			doc.text(dateStr, authStartX + colA + colB + 8, dateY + 7);
			doc.y = dateY + 34;

			if (stampBuf) {
				doc.font("Helvetica").fontSize(10).fillColor(TEXT_DARK).text("Journal stamp:");
				doc.moveDown(0.5);
				try {
					doc.image(stampBuf, doc.page.margins.left, doc.y, { fit: [108, 108] });
				} catch {
					// Ignore invalid stamp image
				}
			}
		}

		addPageFooters(doc);
		doc.end();
	});
}
