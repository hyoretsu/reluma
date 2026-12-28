import { isEditorialRole } from "@/modules/users/roles";
import type { DatabaseClient } from "@/shared/infra/sql";
import type { KernelUnitOfWork } from "@/shared/repositories";
import { buildDocumentCode, buildProtocolCode } from "../domain/documentCode";
import type {
	AssignReviewerBody,
	CreateSubmissionBody,
	IssueOfficialDocumentBody,
	OfficialDocumentReturn,
	OfficialDocumentType,
	RecordEditorialDecisionBody,
	ReviewAssignmentReturn,
	SubmissionCoauthorReturn,
	SubmissionDetailReturn,
	SubmissionFileReturn,
	SubmissionFileRole,
	SubmissionListReturn,
	SubmissionStatus,
	SubmissionSummaryReturn,
	SubmitReviewBody,
} from "../dtos";
import { SubmissionDomainError } from "../errors";
import {
	type ApcPaymentConfig,
	generateOfficialDocumentPdf,
} from "../infra/pdf/OfficialDocumentPdfGenerator";
import { SubmissionFileStorage } from "../infra/storage/SubmissionFileStorage";
import { SubmissionRepository } from "../repositories/SubmissionRepository";

const ALLOWED_TRANSITIONS: Record<SubmissionStatus, SubmissionStatus[]> = {
	approved: ["published", "rejected"],
	in_review: ["revisions_required", "approved", "rejected"],
	published: [],
	queued: ["in_review", "revisions_required", "approved", "rejected"],
	rejected: [],
	revisions_required: ["in_review", "approved", "rejected"],
};

const DEFAULT_REVIEW_DUE_DAYS = 30;
const DEFAULT_JOURNAL_NAME = "Aufklärung: Journal of Philosophy";
const DEFAULT_JOURNAL_LOCATION = "João Pessoa-PB (Brazil)";
const DEFAULT_JOURNAL_URL = "https://periodicos.ufpb.br/index.php/arf";
const DEFAULT_JOURNAL_EMAIL = "revistaaufklarung@hotmail.com";
const DEFAULT_ISSN_ONLINE = "2318-9428";
const DEFAULT_ISSN_PRINT = "2358-8470";
const DEFAULT_DOI_PREFIX = "10.18012/ARF";

function toIso(d: Date | string | null | undefined): string | null {
	if (!d) return null;
	return d instanceof Date ? d.toISOString() : new Date(d).toISOString();
}

function toStringArray(value: unknown): string[] {
	return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

function mapSummary(row: {
	apcCharged: boolean;
	createdAt: Date;
	decidedAt: Date | null;
	id: string;
	protocolCode: string;
	section: string;
	status: string;
	submissionNumber: number;
	title: string;
	titleEn: string | null;
	updatedAt: Date;
}): typeof SubmissionSummaryReturn.static {
	return {
		apcCharged: row.apcCharged,
		createdAt: row.createdAt.toISOString(),
		decidedAt: toIso(row.decidedAt),
		id: row.id,
		protocolCode: row.protocolCode,
		section: row.section as (typeof SubmissionSummaryReturn.static)["section"],
		status: row.status as SubmissionStatus,
		submissionNumber: row.submissionNumber,
		title: row.title,
		titleEn: row.titleEn,
		updatedAt: row.updatedAt.toISOString(),
	};
}

function mapDocument(row: {
	amountCents: number | null;
	createdAt: Date;
	currency: string | null;
	documentCode: string;
	dueAt: Date | null;
	editorInChiefId: string | null;
	id: string;
	issuedAt: Date;
	issueYear: number;
	managingEditorId: string | null;
	revisionNumber: number;
	sequenceNumber: number;
	submissionId: string;
	type: string;
	waiverCents: number | null;
}): typeof OfficialDocumentReturn.static {
	return {
		amountCents: row.amountCents,
		createdAt: row.createdAt.toISOString(),
		currency: row.currency,
		documentCode: row.documentCode,
		dueAt: toIso(row.dueAt),
		editorInChiefId: row.editorInChiefId,
		id: row.id,
		issuedAt: row.issuedAt.toISOString(),
		issueYear: row.issueYear,
		managingEditorId: row.managingEditorId,
		revisionNumber: row.revisionNumber,
		sequenceNumber: row.sequenceNumber,
		submissionId: row.submissionId,
		type: row.type as OfficialDocumentType,
		waiverCents: row.waiverCents,
	};
}

export class ManageSubmissions {
	constructor(
		private readonly unitOfWork: KernelUnitOfWork,
		private readonly storage = new SubmissionFileStorage(),
	) {}

	async create(
		authorId: string,
		authorRole: string,
		body: CreateSubmissionBody,
	): Promise<SubmissionDetailReturn> {
		if (body.section === "editorial" && !isEditorialRole(authorRole)) {
			throw new SubmissionDomainError("EDITORIAL_SECTION_FORBIDDEN", 403);
		}
		if (!body.conditionsAccepted || !body.copyrightAccepted || !body.blindReviewConfirmed) {
			throw new SubmissionDomainError("INVALID_SUBMISSION", 422);
		}

		const submissionId = await this.unitOfWork.run(async ({ db, outbox }) => {
			const repo = new SubmissionRepository(db);
			const variant = body.variantSlug
				? await db.orm.public.Variant.where({ slug: body.variantSlug }).first()
				: await db.orm.public.Variant.where({ slug: "aufklarung" }).first();

			const prefix = variant?.documentCodePrefix || "ARF";
			const submissionNumber = body.submissionNumber ?? (await repo.nextSubmissionNumber());
			const year = new Date().getUTCFullYear();
			const protocolCode = buildProtocolCode(prefix, year, submissionNumber);

			const created = await db.orm.public.Submission.create({
				abstract: body.abstract,
				abstractEn: body.abstractEn ?? null,
				apcCharged: false,
				authorAddress: body.authorAddress ?? null,
				authorAffiliation: body.authorAffiliation,
				authorBio: body.authorBio,
				authorId,
				authorLattesUrl: body.authorLattesUrl ?? null,
				authorOrcidUrl: body.authorOrcidUrl,
				authorTitle: body.authorTitle,
				blindReviewConfirmed: body.blindReviewConfirmed,
				commentsToEditor: body.commentsToEditor ?? null,
				conditionsAccepted: body.conditionsAccepted,
				copyrightAccepted: body.copyrightAccepted,
				keywords: body.keywords,
				keywordsEn: body.keywordsEn ?? null,
				protocolCode,
				section: body.section,
				status: "queued",
				submissionNumber,
				title: body.title,
				titleEn: body.titleEn ?? null,
				variantId: variant?.id ?? null,
			});

			if (body.coauthors?.length) {
				for (let i = 0; i < body.coauthors.length; i++) {
					const c = body.coauthors[i]!;
					await db.orm.public.SubmissionCoauthor.create({
						affiliation: c.affiliation,
						bio: c.bio ?? null,
						email: c.email,
						lattesUrl: c.lattesUrl ?? null,
						name: c.name,
						orcidUrl: c.orcidUrl ?? null,
						order: i,
						submissionId: created.id,
						title: c.title ?? null,
					});
				}
			}

			await outbox.append({
				aggregateId: created.id,
				id: crypto.randomUUID(),
				payload: {
					protocolCode: created.protocolCode,
					section: created.section,
					submissionNumber: created.submissionNumber,
					title: created.title,
				},
				type: "submission.created",
				userId: authorId,
			});

			return created.id;
		});

		return this.getDetail(submissionId, authorId, authorRole);
	}

	async listMine(
		authorId: string,
		opts: { limit: number; page: number; status?: SubmissionStatus },
	): Promise<SubmissionListReturn> {
		return this.unitOfWork.run(async ({ db }) => {
			const where = opts.status ? { authorId, status: opts.status } : { authorId };
			const rows = await db.orm.public.Submission.where(where)
				.orderBy(row => row.createdAt.desc())
				.all();
			const total = rows.length;
			const start = (opts.page - 1) * opts.limit;
			const items = rows.slice(start, start + opts.limit).map(mapSummary);
			return { items, limit: opts.limit, page: opts.page, total };
		});
	}

	async listAdmin(opts: {
		limit: number;
		page: number;
		search?: string;
		section?: string;
		status?: SubmissionStatus;
		view?: "queue" | "approved" | "archive";
	}): Promise<SubmissionListReturn> {
		return this.unitOfWork.run(async ({ db }) => {
			let rows = await db.orm.public.Submission.orderBy(row => row.createdAt.desc()).all();
			if (opts.section) rows = rows.filter(r => r.section === opts.section);
			if (opts.status) rows = rows.filter(r => r.status === opts.status);
			if (opts.view === "queue") {
				rows = rows.filter(
					r =>
						r.status === "queued" ||
						r.status === "in_review" ||
						r.status === "revisions_required",
				);
			} else if (opts.view === "approved") {
				rows = rows.filter(r => r.status === "approved");
			} else if (opts.view === "archive") {
				rows = rows.filter(r => r.status === "rejected" || r.status === "published");
			}
			if (opts.search?.trim()) {
				const q = opts.search.trim().toLowerCase();
				rows = rows.filter(
					r =>
						r.title.toLowerCase().includes(q) ||
						r.protocolCode.toLowerCase().includes(q) ||
						String(r.submissionNumber).includes(q),
				);
			}
			const total = rows.length;
			const start = (opts.page - 1) * opts.limit;
			const items = rows.slice(start, start + opts.limit).map(mapSummary);
			return { items, limit: opts.limit, page: opts.page, total };
		});
	}

	async listAssignedReviews(reviewerId: string) {
		return this.unitOfWork.run(async ({ db }) => {
			const assignments = await db.orm.public.ReviewAssignment.where({ reviewerId })
				.orderBy(row => row.createdAt.desc())
				.all();
			const results = [];
			for (const a of assignments) {
				const sub = await db.orm.public.Submission.where({ id: a.submissionId }).first();
				if (!sub) continue;
				results.push({
					assignment: {
						commentsToAuthor: a.commentsToAuthor,
						commentsToEditor: a.commentsToEditor,
						completedAt: toIso(a.completedAt),
						createdAt: a.createdAt.toISOString(),
						dueAt: a.dueAt.toISOString(),
						id: a.id,
						recommendation:
							a.recommendation as (typeof ReviewAssignmentReturn.static)["recommendation"],
						reviewerId: a.reviewerId,
						status: a.status as (typeof ReviewAssignmentReturn.static)["status"],
						submissionId: a.submissionId,
					},
					submission: mapSummary(sub),
				});
			}
			return results;
		});
	}

	async getDetail(
		submissionId: string,
		actorId: string,
		actorRole: string,
	): Promise<SubmissionDetailReturn> {
		return this.unitOfWork.run(async ({ db }) => {
			const repo = new SubmissionRepository(db);
			const sub = await repo.findById(submissionId);
			if (!sub) throw new SubmissionDomainError("SUBMISSION_NOT_FOUND", 404);

			const editorial = isEditorialRole(actorRole);
			const isAuthor = sub.authorId === actorId;
			const reviewAssignment =
				!editorial && !isAuthor ? await repo.findReviewForUser(submissionId, actorId) : null;

			if (!editorial && !isAuthor && !reviewAssignment) {
				throw new SubmissionDomainError("FORBIDDEN", 403);
			}

			const anonymize = Boolean(reviewAssignment && !editorial && !isAuthor);
			const [author, coauthors, files, reviews, documents] = await Promise.all([
				anonymize ? Promise.resolve(null) : db.orm.public.User.where({ id: sub.authorId }).first(),
				anonymize ? Promise.resolve([]) : repo.findCoauthors(submissionId),
				repo.findFiles(submissionId),
				editorial
					? repo.findReviews(submissionId)
					: reviewAssignment
						? Promise.resolve([reviewAssignment])
						: Promise.resolve([]),
				anonymize ? Promise.resolve([]) : repo.findDocuments(submissionId),
			]);

			const visibleFiles: (typeof SubmissionFileReturn.static)[] = files
				.filter(f => !(anonymize && f.role === "credentials"))
				.map(f => ({
					createdAt: f.createdAt.toISOString(),
					id: f.id,
					mimeType: f.mimeType,
					originalName: f.originalName,
					role: f.role as SubmissionFileRole,
					sizeBytes: f.sizeBytes,
					version: f.version,
				}));

			const mappedCoauthors: (typeof SubmissionCoauthorReturn.static)[] = coauthors.map(c => ({
				affiliation: c.affiliation,
				bio: c.bio,
				email: c.email,
				id: c.id,
				lattesUrl: c.lattesUrl,
				name: c.name,
				orcidUrl: c.orcidUrl,
				order: c.order,
				title: c.title,
			}));

			const mappedReviews: (typeof ReviewAssignmentReturn.static)[] = reviews.map(r => ({
				commentsToAuthor: r.commentsToAuthor,
				commentsToEditor: r.commentsToEditor,
				completedAt: toIso(r.completedAt),
				createdAt: r.createdAt.toISOString(),
				dueAt: r.dueAt.toISOString(),
				id: r.id,
				recommendation: r.recommendation as (typeof ReviewAssignmentReturn.static)["recommendation"],
				reviewerId: r.reviewerId,
				status: r.status as (typeof ReviewAssignmentReturn.static)["status"],
				submissionId: r.submissionId,
			}));

			return {
				...mapSummary(sub),
				abstract: sub.abstract,
				abstractEn: sub.abstractEn,
				authorAddress: anonymize ? null : sub.authorAddress,
				authorAffiliation: anonymize ? null : sub.authorAffiliation,
				authorBio: anonymize ? null : sub.authorBio,
				authorId: anonymize ? null : sub.authorId,
				authorLattesUrl: anonymize ? null : sub.authorLattesUrl,
				authorName: anonymize ? null : (author?.name ?? null),
				authorOrcidUrl: anonymize ? null : sub.authorOrcidUrl,
				authorTitle: anonymize ? null : sub.authorTitle,
				blindReviewConfirmed: sub.blindReviewConfirmed,
				coauthors: mappedCoauthors,
				commentsToEditor: anonymize ? null : sub.commentsToEditor,
				conditionsAccepted: sub.conditionsAccepted,
				copyrightAccepted: sub.copyrightAccepted,
				decisionNotes: anonymize ? null : sub.decisionNotes,
				documents: documents.map(mapDocument),
				files: visibleFiles,
				keywords: toStringArray(sub.keywords),
				keywordsEn: sub.keywordsEn ? toStringArray(sub.keywordsEn) : null,
				reviews: mappedReviews,
				targetIssue: sub.targetIssue,
				targetVolume: sub.targetVolume,
				targetYear: sub.targetYear,
			};
		});
	}

	async uploadFile(
		submissionId: string,
		actorId: string,
		actorRole: string,
		role: SubmissionFileRole,
		file: File,
	): Promise<typeof SubmissionFileReturn.static> {
		this.storage.validate(role, file);

		return this.unitOfWork.run(async ({ db }) => {
			const repo = new SubmissionRepository(db);
			const sub = await repo.findById(submissionId);
			if (!sub) throw new SubmissionDomainError("SUBMISSION_NOT_FOUND", 404);
			if (sub.authorId !== actorId && !isEditorialRole(actorRole)) {
				throw new SubmissionDomainError("FORBIDDEN", 403);
			}

			const version = await repo.nextFileVersion(submissionId, role);
			const { sizeBytes, storageKey } = await this.storage.save(submissionId, file);

			const created = await db.orm.public.SubmissionFile.create({
				mimeType: file.type || "application/octet-stream",
				originalName: file.name,
				role,
				sizeBytes,
				storageKey,
				submissionId,
				uploadedById: actorId,
				version,
			});

			return {
				createdAt: created.createdAt.toISOString(),
				id: created.id,
				mimeType: created.mimeType,
				originalName: created.originalName,
				role: created.role as SubmissionFileRole,
				sizeBytes: created.sizeBytes,
				version: created.version,
			};
		});
	}

	async downloadFile(submissionId: string, fileId: string, actorId: string, actorRole: string) {
		return this.unitOfWork.run(async ({ db }) => {
			const repo = new SubmissionRepository(db);
			const sub = await repo.findById(submissionId);
			if (!sub) throw new SubmissionDomainError("SUBMISSION_NOT_FOUND", 404);

			const editorial = isEditorialRole(actorRole);
			const isAuthor = sub.authorId === actorId;
			const reviewAssignment =
				!editorial && !isAuthor ? await repo.findReviewForUser(submissionId, actorId) : null;

			if (!editorial && !isAuthor && !reviewAssignment) {
				throw new SubmissionDomainError("FORBIDDEN", 403);
			}

			const fileRecord = await repo.findFileById(submissionId, fileId);
			if (!fileRecord) throw new SubmissionDomainError("FILE_NOT_FOUND", 404);

			if (reviewAssignment && !editorial && !isAuthor && fileRecord.role === "credentials") {
				throw new SubmissionDomainError("FORBIDDEN", 403);
			}

			const content = await this.storage.read(fileRecord.storageKey);
			return {
				content,
				mimeType: fileRecord.mimeType,
				originalName: fileRecord.originalName,
			};
		});
	}

	async submitRevision(
		submissionId: string,
		actorId: string,
		actorRole: string,
		file: File,
	): Promise<SubmissionDetailReturn> {
		this.storage.validate("revision", file);

		await this.unitOfWork.run(async ({ db, outbox }) => {
			const repo = new SubmissionRepository(db);
			const sub = await repo.findById(submissionId);
			if (!sub) throw new SubmissionDomainError("SUBMISSION_NOT_FOUND", 404);
			if (sub.authorId !== actorId && !isEditorialRole(actorRole)) {
				throw new SubmissionDomainError("FORBIDDEN", 403);
			}
			if (sub.status !== "revisions_required") {
				throw new SubmissionDomainError("RESUBMISSION_NOT_ALLOWED", 409);
			}

			const version = await repo.nextFileVersion(submissionId, "revision");
			const { sizeBytes, storageKey } = await this.storage.save(submissionId, file);

			await db.orm.public.SubmissionFile.create({
				mimeType: file.type || "application/octet-stream",
				originalName: file.name,
				role: "revision",
				sizeBytes,
				storageKey,
				submissionId,
				uploadedById: actorId,
				version,
			});

			await db.orm.public.Submission.where({ id: submissionId }).update({ status: "in_review" });

			await outbox.append({
				aggregateId: submissionId,
				id: crypto.randomUUID(),
				payload: {
					fromStatus: "revisions_required",
					protocolCode: sub.protocolCode,
					status: "in_review",
					title: sub.title,
				},
				type: "submission.status_changed",
				userId: sub.authorId,
			});
		});

		return this.getDetail(submissionId, actorId, actorRole);
	}

	async assignReviewer(
		submissionId: string,
		assignedById: string,
		body: AssignReviewerBody,
	): Promise<typeof ReviewAssignmentReturn.static> {
		return this.unitOfWork.run(async ({ db, outbox }) => {
			const repo = new SubmissionRepository(db);
			const sub = await repo.findById(submissionId);
			if (!sub) throw new SubmissionDomainError("SUBMISSION_NOT_FOUND", 404);

			const reviewer = await db.orm.public.User.where({ id: body.reviewerId }).first();
			if (!reviewer) throw new SubmissionDomainError("REVIEWER_NOT_FOUND", 404);

			const existing = await repo.findReviewForUser(submissionId, body.reviewerId);
			if (existing) throw new SubmissionDomainError("REVIEWER_ALREADY_ASSIGNED", 409);

			const dueAt = body.dueAt
				? new Date(body.dueAt)
				: new Date(Date.now() + DEFAULT_REVIEW_DUE_DAYS * 86_400_000);

			const created = await db.orm.public.ReviewAssignment.create({
				assignedById,
				dueAt,
				reviewerId: body.reviewerId,
				status: "pending",
				submissionId,
			});

			if (sub.status === "queued") {
				await db.orm.public.Submission.where({ id: submissionId }).update({ status: "in_review" });
			}

			await outbox.append({
				aggregateId: submissionId,
				id: crypto.randomUUID(),
				payload: {
					assignmentId: created.id,
					dueAt: dueAt.toISOString(),
					reviewerEmail: reviewer.email,
					reviewerId: reviewer.id,
					reviewerName: reviewer.name,
					section: sub.section,
					title: sub.title,
				},
				type: "submission.reviewer_assigned",
				userId: reviewer.id,
			});

			return {
				commentsToAuthor: created.commentsToAuthor,
				commentsToEditor: created.commentsToEditor,
				completedAt: toIso(created.completedAt),
				createdAt: created.createdAt.toISOString(),
				dueAt: created.dueAt.toISOString(),
				id: created.id,
				recommendation: null,
				reviewerId: created.reviewerId,
				status: created.status as (typeof ReviewAssignmentReturn.static)["status"],
				submissionId: created.submissionId,
			};
		});
	}

	async submitReview(
		assignmentId: string,
		reviewerId: string,
		body: SubmitReviewBody,
	): Promise<typeof ReviewAssignmentReturn.static> {
		return this.unitOfWork.run(async ({ db }) => {
			const repo = new SubmissionRepository(db);
			const assignment = await repo.findReviewById(assignmentId);
			if (!assignment) throw new SubmissionDomainError("REVIEW_ASSIGNMENT_NOT_FOUND", 404);
			if (assignment.reviewerId !== reviewerId) throw new SubmissionDomainError("FORBIDDEN", 403);

			const completedAt = new Date();
			const updated = await db.orm.public.ReviewAssignment.where({ id: assignmentId }).update({
				commentsToAuthor: body.commentsToAuthor,
				commentsToEditor: body.commentsToEditor ?? null,
				completedAt,
				recommendation: body.recommendation,
				status: "completed",
			});
			if (!updated) throw new SubmissionDomainError("REVIEW_ASSIGNMENT_NOT_FOUND", 404);

			return {
				commentsToAuthor: updated.commentsToAuthor,
				commentsToEditor: updated.commentsToEditor,
				completedAt: toIso(updated.completedAt),
				createdAt: updated.createdAt.toISOString(),
				dueAt: updated.dueAt.toISOString(),
				id: updated.id,
				recommendation:
					updated.recommendation as (typeof ReviewAssignmentReturn.static)["recommendation"],
				reviewerId: updated.reviewerId,
				status: updated.status as (typeof ReviewAssignmentReturn.static)["status"],
				submissionId: updated.submissionId,
			};
		});
	}

	private async resolveSignatories(
		db: DatabaseClient,
		requestedEicId?: string,
		requestedMeId?: string,
		fallbackActorId?: string,
	) {
		const eic = requestedEicId
			? await db.orm.public.User.where({ id: requestedEicId }).first()
			: await db.orm.public.User.where({ role: "editor_in_chief" }).first();
		const me = requestedMeId
			? await db.orm.public.User.where({ id: requestedMeId }).first()
			: fallbackActorId
				? await db.orm.public.User.where({ id: fallbackActorId }).first()
				: null;
		return { editorInChief: eic, managingEditor: me };
	}

	private async createOfficialDocumentTx(
		db: DatabaseClient,
		params: {
			amountCents?: number | null;
			currency?: string | null;
			dueDays?: number;
			editorInChiefId?: string | null;
			isRevision?: boolean;
			issuedById: string;
			managingEditorId?: string | null;
			newSequence?: boolean;
			prefix: string;
			submissionId: string;
			submissionNumber: number;
			type: OfficialDocumentType;
			waiverCents?: number | null;
		},
	) {
		const repo = new SubmissionRepository(db);
		const issuedAt = new Date();
		const issueYear = issuedAt.getUTCFullYear();
		const latest = await repo.findLatestDocument(params.submissionId, params.type, issueYear);

		let sequenceNumber = latest?.sequenceNumber ?? 1;
		let revisionNumber = latest?.revisionNumber ?? 1;

		if (latest) {
			if (params.newSequence) {
				sequenceNumber = latest.sequenceNumber + 1;
				revisionNumber = 1;
			} else if (params.isRevision) {
				revisionNumber = latest.revisionNumber + 1;
			} else {
				// Never share an ID between two different issued documents
				revisionNumber = latest.revisionNumber + 1;
			}
		}

		const documentCode = buildDocumentCode({
			issueYear,
			prefix: params.prefix,
			revisionNumber,
			sequenceNumber,
			submissionNumber: params.submissionNumber,
			type: params.type,
		});

		const dueAt =
			params.type === "APC" && params.dueDays
				? new Date(issuedAt.getTime() + params.dueDays * 86_400_000)
				: null;

		return db.orm.public.OfficialDocument.create({
			amountCents: params.amountCents ?? null,
			currency: params.currency ?? null,
			documentCode,
			dueAt,
			editorInChiefId: params.editorInChiefId ?? null,
			issuedAt,
			issuedById: params.issuedById,
			issueYear,
			managingEditorId: params.managingEditorId ?? null,
			revisionNumber,
			sequenceNumber,
			submissionId: params.submissionId,
			type: params.type,
			waiverCents: params.waiverCents ?? null,
		});
	}

	async recordDecision(
		submissionId: string,
		actorId: string,
		actorRole: string,
		body: RecordEditorialDecisionBody,
	): Promise<SubmissionDetailReturn> {
		await this.unitOfWork.run(async ({ db, outbox }) => {
			const repo = new SubmissionRepository(db);
			const sub = await repo.findById(submissionId);
			if (!sub) throw new SubmissionDomainError("SUBMISSION_NOT_FOUND", 404);

			const allowed = ALLOWED_TRANSITIONS[sub.status as SubmissionStatus] ?? [];
			if (!allowed.includes(body.status)) {
				throw new SubmissionDomainError("INVALID_STATUS_TRANSITION", 409);
			}

			const variant = sub.variantId
				? await db.orm.public.Variant.where({ id: sub.variantId }).first()
				: await db.orm.public.Variant.where({ slug: "aufklarung" }).first();

			const shouldChargeApc =
				body.status === "approved"
					? (body.chargeApc ?? variant?.apcDefaultEnabled ?? false)
					: sub.apcCharged;

			const decidedAt = new Date();
			await db.orm.public.Submission.where({ id: submissionId }).update({
				apcCharged: shouldChargeApc,
				decidedAt,
				decidedById: actorId,
				decisionNotes: body.decisionNotes ?? sub.decisionNotes,
				status: body.status,
				targetIssue: body.targetIssue ?? sub.targetIssue,
				targetVolume: body.targetVolume ?? sub.targetVolume,
				targetYear: body.targetYear ?? sub.targetYear,
			});

			const issuedDocumentIds: string[] = [];
			if (body.status === "approved") {
				const prefix = variant?.documentCodePrefix || "ARF";
				const { editorInChief, managingEditor } = await this.resolveSignatories(
					db,
					body.editorInChiefId,
					body.managingEditorId,
					actorId,
				);

				const accDoc = await this.createOfficialDocumentTx(db, {
					editorInChiefId: editorInChief?.id ?? null,
					issuedById: actorId,
					managingEditorId: managingEditor?.id ?? null,
					prefix,
					submissionId,
					submissionNumber: sub.submissionNumber,
					type: "ACC",
				});
				issuedDocumentIds.push(accDoc.id);

				if (shouldChargeApc) {
					const apcDoc = await this.createOfficialDocumentTx(db, {
						amountCents: body.apcAmountCents ?? variant?.apcDefaultAmountCents ?? 65000,
						currency: body.apcCurrency ?? variant?.apcCurrency ?? "USD",
						dueDays: body.apcDueDays ?? variant?.apcDueDays ?? 30,
						editorInChiefId: editorInChief?.id ?? null,
						issuedById: actorId,
						managingEditorId: managingEditor?.id ?? null,
						prefix,
						submissionId,
						submissionNumber: sub.submissionNumber,
						type: "APC",
						waiverCents: body.apcWaiverCents ?? 0,
					});
					issuedDocumentIds.push(apcDoc.id);
				}
			}

			await outbox.append({
				aggregateId: submissionId,
				id: crypto.randomUUID(),
				payload: {
					apcCharged: shouldChargeApc,
					decisionNotes: body.decisionNotes ?? null,
					documentIds: issuedDocumentIds,
					protocolCode: sub.protocolCode,
					status: body.status,
					title: sub.title,
				},
				type: "submission.status_changed",
				userId: sub.authorId,
			});
		});

		return this.getDetail(submissionId, actorId, actorRole);
	}

	async issueDocument(
		submissionId: string,
		actorId: string,
		body: IssueOfficialDocumentBody,
	): Promise<typeof OfficialDocumentReturn.static> {
		return this.unitOfWork.run(async ({ db }) => {
			const repo = new SubmissionRepository(db);
			const sub = await repo.findById(submissionId);
			if (!sub) throw new SubmissionDomainError("SUBMISSION_NOT_FOUND", 404);

			const variant = sub.variantId
				? await db.orm.public.Variant.where({ id: sub.variantId }).first()
				: await db.orm.public.Variant.where({ slug: "aufklarung" }).first();

			if (body.targetVolume || body.targetIssue || body.targetYear) {
				await db.orm.public.Submission.where({ id: submissionId }).update({
					targetIssue: body.targetIssue ?? sub.targetIssue,
					targetVolume: body.targetVolume ?? sub.targetVolume,
					targetYear: body.targetYear ?? sub.targetYear,
				});
			}

			const { editorInChief, managingEditor } = await this.resolveSignatories(
				db,
				body.editorInChiefId,
				body.managingEditorId,
				actorId,
			);

			const created = await this.createOfficialDocumentTx(db, {
				amountCents:
					body.type === "APC" || body.type === "REC"
						? (body.amountCents ?? variant?.apcDefaultAmountCents ?? 65000)
						: null,
				currency:
					body.type === "APC" || body.type === "REC"
						? (body.currency ?? variant?.apcCurrency ?? "USD")
						: null,
				dueDays: body.type === "APC" ? (body.dueDays ?? variant?.apcDueDays ?? 30) : undefined,
				editorInChiefId: editorInChief?.id ?? null,
				isRevision: body.isRevision,
				issuedById: actorId,
				managingEditorId: managingEditor?.id ?? null,
				newSequence: body.newSequence,
				prefix: variant?.documentCodePrefix || "ARF",
				submissionId,
				submissionNumber: sub.submissionNumber,
				type: body.type,
				waiverCents: body.waiverCents ?? (body.type === "APC" ? 0 : null),
			});

			return mapDocument(created);
		});
	}

	async renderDocumentPdf(
		submissionId: string,
		documentId: string,
		actorId?: string,
		actorRole?: string,
	): Promise<{ buffer: Buffer; filename: string }> {
		const data = await this.unitOfWork.run(async ({ db }) => {
			const repo = new SubmissionRepository(db);
			const sub = await repo.findById(submissionId);
			if (!sub) throw new SubmissionDomainError("SUBMISSION_NOT_FOUND", 404);

			if (actorId && actorRole !== undefined) {
				if (sub.authorId !== actorId && !isEditorialRole(actorRole)) {
					throw new SubmissionDomainError("FORBIDDEN", 403);
				}
			}

			const doc = await repo.findDocumentById(submissionId, documentId);
			if (!doc) throw new SubmissionDomainError("DOCUMENT_NOT_FOUND", 404);

			const [author, coauthors, variant, eic, me] = await Promise.all([
				db.orm.public.User.where({ id: sub.authorId }).first(),
				repo.findCoauthors(submissionId),
				sub.variantId
					? db.orm.public.Variant.where({ id: sub.variantId }).first()
					: db.orm.public.Variant.where({ slug: "aufklarung" }).first(),
				doc.editorInChiefId
					? db.orm.public.User.where({ id: doc.editorInChiefId }).first()
					: db.orm.public.User.where({ role: "editor_in_chief" }).first(),
				doc.managingEditorId
					? db.orm.public.User.where({ id: doc.managingEditorId }).first()
					: Promise.resolve(null),
			]);

			return { author, coauthors, doc, eic, me, sub, variant };
		});

		const buffer = await generateOfficialDocumentPdf({
			amountCents: data.doc.amountCents,
			authorAddress: data.sub.authorAddress,
			authorAffiliation: data.sub.authorAffiliation,
			authorEmail: data.author?.email ?? "",
			authorName: data.author?.name ?? "Author",
			authorOrcid: data.sub.authorOrcidUrl,
			coauthorNames: data.coauthors.map(c => c.name),
			contactEmail: data.variant?.contactEmail ?? DEFAULT_JOURNAL_EMAIL,
			currency: data.doc.currency ?? data.variant?.apcCurrency ?? "USD",
			decidedAt: data.sub.decidedAt,
			documentCode: data.doc.documentCode,
			doiPrefix: data.variant?.doiPrefix ?? DEFAULT_DOI_PREFIX,
			dueAt: data.doc.dueAt,
			editorInChiefName: data.eic?.name ?? "Editor-in-Chief",
			editorInChiefSignaturePath: data.eic?.signatureUrl ?? null,
			issnOnline: data.variant?.issnOnline ?? DEFAULT_ISSN_ONLINE,
			issnPrint: data.variant?.issnPrint ?? DEFAULT_ISSN_PRINT,
			issuedAt: data.doc.issuedAt,
			journalLocation: data.variant?.location ?? DEFAULT_JOURNAL_LOCATION,
			journalName: data.variant?.name ?? DEFAULT_JOURNAL_NAME,
			journalSiteUrl: data.variant?.siteUrl ?? DEFAULT_JOURNAL_URL,
			journalStampPath: data.variant?.stampUrl ?? null,
			logoPath: data.variant?.logoUrl ?? null,
			managingEditorName: data.me?.name ?? null,
			managingEditorSignaturePath: data.me?.signatureUrl ?? null,
			paymentConfig: (data.variant?.apcPaymentConfig as ApcPaymentConfig | null) ?? null,
			submissionNumber: data.sub.submissionNumber,
			targetIssue: data.sub.targetIssue,
			targetVolume: data.sub.targetVolume,
			targetYear: data.sub.targetYear,
			title: data.sub.title,
			type: data.doc.type as OfficialDocumentType,
			waiverCents: data.doc.waiverCents,
		});

		return {
			buffer,
			filename: `${data.doc.documentCode}.pdf`,
		};
	}
}
