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
import type { Contract as End } from "../../snapshots/3571fa9d0516f792765b744a6b191ebdf5277a13604aa8cd5886daa141501b17/contract";
import endContract from "../../snapshots/3571fa9d0516f792765b744a6b191ebdf5277a13604aa8cd5886daa141501b17/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/8926759f239a50704321f780680cc766c774cda0d6880d32d365873608cbeaf0/contract";
import startContract from "../../snapshots/8926759f239a50704321f780680cc766c774cda0d6880d32d365873608cbeaf0/contract.json" with { type: "json" };

export default class M extends Migration<Start, End> {
	override readonly startContractJson = startContract;
	override readonly endContractJson = endContract;

	override get operations() {
		return [
			this.createTable({
				columns: [
					col("abstract", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("authors", "text[]", {
						codecRef: { codecId: "pg/text@1", many: true },
						notNull: true,
					}),
					col("createdAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						default: fn(sql`now()`),
						notNull: true,
					}),
					col("doi", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("fullText", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("id", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("issueId", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("keywords", "text[]", {
						codecRef: { codecId: "pg/text@1", many: true },
						notNull: true,
					}),
					col("pages", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("pdfUrl", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("position", "int4", {
						codecRef: { codecId: "pg/int4@1" },
						default: lit(0),
						notNull: true,
					}),
					col("publishedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
					}),
					col("section", "text", {
						codecRef: { codecId: "pg/text@1" },
						default: lit("ARTICLES"),
						notNull: true,
					}),
					col("title", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("updatedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						notNull: true,
					}),
					col("views", "int4", {
						codecRef: { codecId: "pg/int4@1" },
						default: lit(0),
						notNull: true,
					}),
				],
				constraints: [
					primaryKey(["id"]),
					checkExpression(
						"Article_authors_elem_not_null_2033f92a",
						sql`array_position("authors", NULL) IS NULL`,
					),
					checkExpression(
						"Article_keywords_elem_not_null_f10c6f3f",
						sql`array_position("keywords", NULL) IS NULL`,
					),
					checkExpression("Article_position_non_negative_check_cab1487e", sql`("position" >= 0)`),
					checkExpression(
						"Article_section_check_9da7ce49",
						sql`"section" IN ('EDITORIAL', 'ARTICLES', 'INTERVIEWS', 'TRANSLATIONS', 'REVIEWS')`,
					),
					checkExpression("Article_views_non_negative_check_c4631e0d", sql`(views >= 0)`),
				],
				schema: "public",
				table: "Article",
			}),
			this.createTable({
				columns: [
					col("coverUrl", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("createdAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						default: fn(sql`now()`),
						notNull: true,
					}),
					col("description", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("id", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("isCurrent", "bool", {
						codecRef: { codecId: "pg/bool@1" },
						default: lit(false),
						notNull: true,
					}),
					col("issueLabel", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("number", "int4", { codecRef: { codecId: "pg/int4@1" }, notNull: true }),
					col("publishedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
					}),
					col("subtitle", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("title", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("updatedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						notNull: true,
					}),
					col("volume", "int4", { codecRef: { codecId: "pg/int4@1" }, notNull: true }),
					col("year", "int4", { codecRef: { codecId: "pg/int4@1" }, notNull: true }),
				],
				constraints: [
					primaryKey(["id"]),
					checkExpression("Issue_number_positive_check_2332d9d1", sql`(number > 0)`),
					checkExpression("Issue_volume_positive_check_4be00d29", sql`(volume > 0)`),
					checkExpression("Issue_year_min_check_921c56f3", sql`(year >= 1900)`),
				],
				schema: "public",
				table: "Issue",
			}),
			this.createIndex({
				columns: ["doi"],
				extras: { unique: true },
				index: "Article_doi_key",
				schema: "public",
				table: "Article",
			}),
			this.createIndex({
				columns: ["issueId", "section", "position"],
				index: "Article_issueId_section_position_idx",
				schema: "public",
				table: "Article",
			}),
			this.createIndex({
				columns: ["isCurrent"],
				index: "Issue_isCurrent_idx",
				schema: "public",
				table: "Issue",
			}),
			this.createIndex({
				columns: ["number"],
				extras: { unique: true },
				index: "Issue_number_key",
				schema: "public",
				table: "Issue",
			}),
			this.createIndex({
				columns: ["publishedAt"],
				index: "Issue_publishedAt_idx",
				schema: "public",
				table: "Issue",
			}),
			this.createIndex({
				columns: ["isCurrent"],
				extras: { unique: true, where: sql`("isCurrent" = true)` },
				index: "Issue_single_current_key_e19f1f4e",
				schema: "public",
				table: "Issue",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["issueId"],
					name: "Article_issueId_fkey",
					onDelete: "cascade",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "Issue" },
				},
				schema: "public",
				table: "Article",
			}),
		];
	}
}

MigrationCLI.run(import.meta.url, M);
