#!/usr/bin/env -S node
import {
	checkExpression,
	col,
	fn,
	lit,
	Migration,
	MigrationCLI,
	primaryKey,
	sql,
} from "@prisma/orm-postgres/migration";
import type { Contract as Start } from "../../snapshots/578e9acc1c1b4ae48c4e3b2d3e3b7e32b3b94bfe339514da1d02d3ef88883653/contract";
import startContract from "../../snapshots/578e9acc1c1b4ae48c4e3b2d3e3b7e32b3b94bfe339514da1d02d3ef88883653/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/8926759f239a50704321f780680cc766c774cda0d6880d32d365873608cbeaf0/contract";
import endContract from "../../snapshots/8926759f239a50704321f780680cc766c774cda0d6880d32d365873608cbeaf0/contract.json" with { type: "json" };

export default class M extends Migration<Start, End> {
	override readonly startContractJson = startContract;
	override readonly endContractJson = endContract;

	override get operations() {
		return [
			this.createTable({
				columns: [
					col("amountCents", "int4", { codecRef: { codecId: "pg/int4@1" } }),
					col("createdAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						default: fn(sql`now()`),
						notNull: true,
					}),
					col("currency", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("documentCode", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("dueAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
					}),
					col("editorInChiefId", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("id", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("issueYear", "int4", { codecRef: { codecId: "pg/int4@1" }, notNull: true }),
					col("issuedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						default: fn(sql`now()`),
						notNull: true,
					}),
					col("issuedById", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("managingEditorId", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("metadata", "jsonb", { codecRef: { codecId: "pg/jsonb@1" } }),
					col("revisionNumber", "int4", {
						codecRef: { codecId: "pg/int4@1" },
						default: lit(1),
						notNull: true,
					}),
					col("sequenceNumber", "int4", {
						codecRef: { codecId: "pg/int4@1" },
						default: lit(1),
						notNull: true,
					}),
					col("storageKey", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("submissionId", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("type", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("waiverCents", "int4", { codecRef: { codecId: "pg/int4@1" } }),
				],
				constraints: [
					primaryKey(["id"]),
					checkExpression("OfficialDocument_issueYear_check", sql`("issueYear" >= 2000)`),
					checkExpression("OfficialDocument_revisionNumber_check", sql`("revisionNumber" > 0)`),
					checkExpression("OfficialDocument_sequenceNumber_check", sql`("sequenceNumber" > 0)`),
					checkExpression(
						"OfficialDocument_type_check",
						sql`(type = ANY (ARRAY['ACC'::text, 'APC'::text, 'REC'::text, 'PUB'::text]))`,
					),
				],
				schema: "public",
				table: "OfficialDocument",
			}),
			this.createTable({
				columns: [
					col("assignedById", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("commentsToAuthor", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("commentsToEditor", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("completedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
					}),
					col("createdAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						default: fn(sql`now()`),
						notNull: true,
					}),
					col("dueAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						notNull: true,
					}),
					col("id", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("recommendation", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("reviewerId", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("status", "text", {
						codecRef: { codecId: "pg/text@1" },
						default: lit("pending"),
						notNull: true,
					}),
					col("submissionId", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("updatedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						notNull: true,
					}),
				],
				constraints: [
					primaryKey(["id"]),
					checkExpression(
						"ReviewAssignment_recommendation_check",
						sql`(recommendation = ANY (ARRAY['approve'::text, 'minor_revisions'::text, 'major_revisions'::text, 'reject'::text]))`,
					),
					checkExpression(
						"ReviewAssignment_status_check",
						sql`(status = ANY (ARRAY['pending'::text, 'in_progress'::text, 'completed'::text, 'declined'::text]))`,
					),
				],
				schema: "public",
				table: "ReviewAssignment",
			}),
			this.createTable({
				columns: [
					col("abstract", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("abstractEn", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("apcCharged", "bool", {
						codecRef: { codecId: "pg/bool@1" },
						default: lit(false),
						notNull: true,
					}),
					col("authorAddress", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("authorAffiliation", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("authorBio", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("authorId", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("authorLattesUrl", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("authorOrcidUrl", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("authorTitle", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("blindReviewConfirmed", "bool", {
						codecRef: { codecId: "pg/bool@1" },
						default: lit(false),
						notNull: true,
					}),
					col("commentsToEditor", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("conditionsAccepted", "bool", {
						codecRef: { codecId: "pg/bool@1" },
						default: lit(false),
						notNull: true,
					}),
					col("copyrightAccepted", "bool", {
						codecRef: { codecId: "pg/bool@1" },
						default: lit(false),
						notNull: true,
					}),
					col("createdAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						default: fn(sql`now()`),
						notNull: true,
					}),
					col("decidedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
					}),
					col("decidedById", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("decisionNotes", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("id", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("keywords", "jsonb", { codecRef: { codecId: "pg/jsonb@1" }, notNull: true }),
					col("keywordsEn", "jsonb", { codecRef: { codecId: "pg/jsonb@1" } }),
					col("protocolCode", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("publishedIssueId", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("section", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("status", "text", {
						codecRef: { codecId: "pg/text@1" },
						default: lit("queued"),
						notNull: true,
					}),
					col("submissionNumber", "int4", { codecRef: { codecId: "pg/int4@1" }, notNull: true }),
					col("targetIssue", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("targetVolume", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("targetYear", "int4", { codecRef: { codecId: "pg/int4@1" } }),
					col("title", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("titleEn", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("updatedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						notNull: true,
					}),
					col("variantId", "text", { codecRef: { codecId: "pg/text@1" } }),
				],
				constraints: [
					primaryKey(["id"]),
					checkExpression(
						"Submission_section_check",
						sql`(section = ANY (ARRAY['editorial'::text, 'artigos'::text, 'entrevistas'::text, 'traducoes'::text, 'resenhas'::text]))`,
					),
					checkExpression(
						"Submission_status_check",
						sql`(status = ANY (ARRAY['queued'::text, 'in_review'::text, 'revisions_required'::text, 'approved'::text, 'rejected'::text, 'published'::text]))`,
					),
					checkExpression("Submission_submissionNumber_check", sql`("submissionNumber" > 0)`),
				],
				schema: "public",
				table: "Submission",
			}),
			this.createTable({
				columns: [
					col("affiliation", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("bio", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("email", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("id", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("lattesUrl", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("name", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("orcidUrl", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("order", "int4", {
						codecRef: { codecId: "pg/int4@1" },
						default: lit(0),
						notNull: true,
					}),
					col("submissionId", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("title", "text", { codecRef: { codecId: "pg/text@1" } }),
				],
				constraints: [primaryKey(["id"])],
				schema: "public",
				table: "SubmissionCoauthor",
			}),
			this.createTable({
				columns: [
					col("createdAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						default: fn(sql`now()`),
						notNull: true,
					}),
					col("id", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("mimeType", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("originalName", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("role", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("sizeBytes", "int4", { codecRef: { codecId: "pg/int4@1" }, notNull: true }),
					col("storageKey", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("submissionId", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("uploadedById", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("version", "int4", {
						codecRef: { codecId: "pg/int4@1" },
						default: lit(1),
						notNull: true,
					}),
				],
				constraints: [
					primaryKey(["id"]),
					checkExpression(
						"SubmissionFile_role_check",
						sql`(role = ANY (ARRAY['manuscript'::text, 'credentials'::text, 'revision'::text, 'translation_original'::text, 'translation_authorization'::text, 'supplementary'::text]))`,
					),
					checkExpression("SubmissionFile_sizeBytes_check", sql`("sizeBytes" >= 0)`),
					checkExpression("SubmissionFile_version_check", sql`(version > 0)`),
				],
				schema: "public",
				table: "SubmissionFile",
			}),
			this.addColumn({
				column: col("apcCurrency", "text", {
					codecRef: { codecId: "pg/text@1" },
					default: lit("USD"),
					notNull: true,
				}),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("apcDefaultAmountCents", "int4", { codecRef: { codecId: "pg/int4@1" } }),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("apcDefaultEnabled", "bool", {
					codecRef: { codecId: "pg/bool@1" },
					default: lit(false),
					notNull: true,
				}),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("apcDueDays", "int4", {
					codecRef: { codecId: "pg/int4@1" },
					default: lit(30),
					notNull: true,
				}),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("apcPaymentConfig", "jsonb", { codecRef: { codecId: "pg/jsonb@1" } }),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("contactEmail", "text", { codecRef: { codecId: "pg/text@1" } }),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("documentCodePrefix", "text", {
					codecRef: { codecId: "pg/text@1" },
					default: lit("ARF"),
					notNull: true,
				}),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("doiPrefix", "text", { codecRef: { codecId: "pg/text@1" } }),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("issnOnline", "text", { codecRef: { codecId: "pg/text@1" } }),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("issnPrint", "text", { codecRef: { codecId: "pg/text@1" } }),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("location", "text", { codecRef: { codecId: "pg/text@1" } }),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("stampUrl", "text", { codecRef: { codecId: "pg/text@1" } }),
				schema: "public",
				table: "Variant",
			}),
			this.addColumn({
				column: col("signatureUrl", "text", { codecRef: { codecId: "pg/text@1" } }),
				schema: "public",
				table: "user",
			}),
			this.addCheckConstraint({
				constraint: "Variant_apcDueDays_check",
				expression: sql`("apcDueDays" > 0)`,
				schema: "public",
				table: "Variant",
			}),
			this.addCheckConstraint({
				constraint: "User_role_check",
				expression: sql`(role = ANY (ARRAY['user'::text, 'author'::text, 'reviewer'::text, 'editor'::text, 'admin'::text, 'editor_in_chief'::text]))`,
				schema: "public",
				table: "user",
			}),
			this.createIndex({
				columns: ["documentCode"],
				extras: { unique: true },
				index: "OfficialDocument_documentCode_key",
				schema: "public",
				table: "OfficialDocument",
			}),
			this.createIndex({
				columns: ["storageKey"],
				extras: { unique: true },
				index: "OfficialDocument_storageKey_key",
				schema: "public",
				table: "OfficialDocument",
			}),
			this.createIndex({
				columns: ["submissionId", "type", "issueYear"],
				index: "OfficialDocument_submissionId_type_issueYear_idx",
				schema: "public",
				table: "OfficialDocument",
			}),
			this.createIndex({
				columns: ["reviewerId", "status"],
				index: "ReviewAssignment_reviewerId_status_idx",
				schema: "public",
				table: "ReviewAssignment",
			}),
			this.createIndex({
				columns: ["submissionId"],
				index: "ReviewAssignment_submissionId_idx",
				schema: "public",
				table: "ReviewAssignment",
			}),
			this.createIndex({
				columns: ["submissionId", "reviewerId"],
				extras: { unique: true },
				index: "ReviewAssignment_submissionId_reviewerId_key",
				schema: "public",
				table: "ReviewAssignment",
			}),
			this.createIndex({
				columns: ["authorId", "createdAt"],
				index: "Submission_authorId_createdAt_idx",
				schema: "public",
				table: "Submission",
			}),
			this.createIndex({
				columns: ["protocolCode"],
				extras: { unique: true },
				index: "Submission_protocolCode_key",
				schema: "public",
				table: "Submission",
			}),
			this.createIndex({
				columns: ["status", "createdAt"],
				index: "Submission_status_createdAt_idx",
				schema: "public",
				table: "Submission",
			}),
			this.createIndex({
				columns: ["submissionNumber"],
				extras: { unique: true },
				index: "Submission_submissionNumber_key",
				schema: "public",
				table: "Submission",
			}),
			this.createIndex({
				columns: ["variantId"],
				index: "Submission_variantId_idx",
				schema: "public",
				table: "Submission",
			}),
			this.createIndex({
				columns: ["submissionId", "order"],
				index: "SubmissionCoauthor_submissionId_order_idx",
				schema: "public",
				table: "SubmissionCoauthor",
			}),
			this.createIndex({
				columns: ["storageKey"],
				extras: { unique: true },
				index: "SubmissionFile_storageKey_key",
				schema: "public",
				table: "SubmissionFile",
			}),
			this.createIndex({
				columns: ["submissionId", "role", "version"],
				index: "SubmissionFile_submissionId_role_version_idx",
				schema: "public",
				table: "SubmissionFile",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["submissionId"],
					name: "OfficialDocument_submissionId_fkey",
					onDelete: "cascade",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "Submission" },
				},
				schema: "public",
				table: "OfficialDocument",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["editorInChiefId"],
					name: "OfficialDocument_editorInChiefId_fkey",
					onDelete: "setNull",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "OfficialDocument",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["issuedById"],
					name: "OfficialDocument_issuedById_fkey",
					onDelete: "setNull",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "OfficialDocument",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["managingEditorId"],
					name: "OfficialDocument_managingEditorId_fkey",
					onDelete: "setNull",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "OfficialDocument",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["submissionId"],
					name: "ReviewAssignment_submissionId_fkey",
					onDelete: "cascade",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "Submission" },
				},
				schema: "public",
				table: "ReviewAssignment",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["assignedById"],
					name: "ReviewAssignment_assignedById_fkey",
					onDelete: "restrict",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "ReviewAssignment",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["reviewerId"],
					name: "ReviewAssignment_reviewerId_fkey",
					onDelete: "restrict",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "ReviewAssignment",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["authorId"],
					name: "Submission_authorId_fkey",
					onDelete: "restrict",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "Submission",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["decidedById"],
					name: "Submission_decidedById_fkey",
					onDelete: "setNull",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "Submission",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["variantId"],
					name: "Submission_variantId_fkey",
					onDelete: "setNull",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "Variant" },
				},
				schema: "public",
				table: "Submission",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["submissionId"],
					name: "SubmissionCoauthor_submissionId_fkey",
					onDelete: "cascade",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "Submission" },
				},
				schema: "public",
				table: "SubmissionCoauthor",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["submissionId"],
					name: "SubmissionFile_submissionId_fkey",
					onDelete: "cascade",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "Submission" },
				},
				schema: "public",
				table: "SubmissionFile",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["uploadedById"],
					name: "SubmissionFile_uploadedById_fkey",
					onDelete: "restrict",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "SubmissionFile",
			}),
		];
	}
}

MigrationCLI.run(import.meta.url, M);
