import { render } from "@react-email/components";
import { mailer, mailSender } from "@/shared/infra/mail";
import { queryRaw } from "@/shared/infra/sql";
import type { KernelUnitOfWork } from "@/shared/repositories";
import type { DomainEvent } from "@/shared/types/events";
import {
	ReviewerAssignedEmail,
	SubmissionConfirmationEmail,
	SubmissionDecisionEmail,
} from "../emails/SubmissionEmails";
import { ManageSubmissions } from "./ManageSubmissions";

const CONSUMER = "submission-emails";

export class ProcessSubmissionEmail {
	private readonly useDefaultMailer: boolean;

	constructor(
		private readonly unitOfWork: KernelUnitOfWork,
		private readonly sendMail?: typeof mailer.sendMail,
	) {
		this.useDefaultMailer = !sendMail;
	}

	async execute(event: DomainEvent): Promise<void> {
		const prepared = await this.unitOfWork.run(async ({ db }) => {
			await queryRaw("SELECT pg_advisory_xact_lock(hashtext($1))", [`${CONSUMER}:${event.id}`]);
			const key = { consumer: CONSUMER, eventId: event.id };
			const existing = await db.query(
				db.sql.public.ProcessedMessage.select("consumer", "eventId")
					.where((fields, ops) =>
						ops.and(ops.eq(fields.consumer, key.consumer), ops.eq(fields.eventId, key.eventId)),
					)
					.limit(1)
					.build(),
			);
			if (existing.length > 0) return null;

			const user = await db.orm.public.User.where({ id: event.userId }).first();
			const sub = await db.orm.public.Submission.where({ id: event.aggregateId }).first();
			const variant = sub?.variantId
				? await db.orm.public.Variant.where({ id: sub.variantId }).first()
				: await db.orm.public.Variant.where({ slug: "aufklarung" }).first();

			await db.orm.public.ProcessedMessage.create(key);

			return {
				journalName: variant?.name ?? "Aufklärung: Journal of Philosophy",
				sub,
				user,
			};
		});

		if (!prepared?.user?.email) return;

		const payload = (event.payload ?? {}) as Record<string, unknown>;
		const attachments: Array<{ content: Buffer; contentType: string; filename: string }> = [];

		let subject = "";
		let html = "";

		if (event.type === "submission.created") {
			const protocolCode = String(payload.protocolCode ?? prepared.sub?.protocolCode ?? "");
			const title = String(payload.title ?? prepared.sub?.title ?? "");
			const section = String(payload.section ?? prepared.sub?.section ?? "");
			subject = `[${prepared.journalName}] Submission received — ${protocolCode}`;
			html = await render(
				SubmissionConfirmationEmail({
					authorName: prepared.user.name,
					journalName: prepared.journalName,
					protocolCode,
					section,
					title,
				}),
			);
		} else if (event.type === "submission.status_changed") {
			const status = String(payload.status ?? prepared.sub?.status ?? "");
			const protocolCode = String(payload.protocolCode ?? prepared.sub?.protocolCode ?? "");
			const title = String(payload.title ?? prepared.sub?.title ?? "");
			const decisionNotes = typeof payload.decisionNotes === "string" ? payload.decisionNotes : null;
			const apcCharged = Boolean(payload.apcCharged);

			subject =
				status === "approved"
					? `[${prepared.journalName}] Manuscript accepted — ${protocolCode}`
					: `[${prepared.journalName}] Editorial update — ${protocolCode}`;

			html = await render(
				SubmissionDecisionEmail({
					apcCharged,
					authorName: prepared.user.name,
					decisionNotes,
					journalName: prepared.journalName,
					protocolCode,
					status,
					title,
				}),
			);

			const documentIds = Array.isArray(payload.documentIds)
				? payload.documentIds.filter((id): id is string => typeof id === "string")
				: [];
			if (documentIds.length > 0 && prepared.sub) {
				const submissions = new ManageSubmissions(this.unitOfWork);
				for (const docId of documentIds) {
					const rendered = await submissions.renderDocumentPdf(prepared.sub.id, docId);
					attachments.push({
						content: rendered.buffer,
						contentType: "application/pdf",
						filename: rendered.filename,
					});
				}
			}
		} else if (event.type === "submission.reviewer_assigned") {
			const title = String(payload.title ?? prepared.sub?.title ?? "");
			const section = String(payload.section ?? prepared.sub?.section ?? "");
			const dueAt = String(payload.dueAt ?? "");
			subject = `[${prepared.journalName}] Peer review invitation`;
			html = await render(
				ReviewerAssignedEmail({
					dueAt,
					journalName: prepared.journalName,
					reviewerName: prepared.user.name,
					section,
					title,
				}),
			);
		} else {
			return;
		}

		if (this.useDefaultMailer && !process.env.SMTP_HOST) return;

		const deliver = this.sendMail ?? mailer.sendMail.bind(mailer);
		await deliver({
			attachments,
			from: mailSender(prepared.journalName),
			html,
			subject,
			to: prepared.user.email,
		});
	}
}
