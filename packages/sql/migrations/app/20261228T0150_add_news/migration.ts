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
import type { Contract as End } from "../../snapshots/578e9acc1c1b4ae48c4e3b2d3e3b7e32b3b94bfe339514da1d02d3ef88883653/contract";
import endContract from "../../snapshots/578e9acc1c1b4ae48c4e3b2d3e3b7e32b3b94bfe339514da1d02d3ef88883653/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/f6046fa300f5bdcd6259f641fcc55b834639e3f4acd00f7a97585ba8b42a6bce/contract";
import startContract from "../../snapshots/f6046fa300f5bdcd6259f641fcc55b834639e3f4acd00f7a97585ba8b42a6bce/contract.json" with { type: "json" };

export default class M extends Migration<Start, End> {
	override readonly startContractJson = startContract;
	override readonly endContractJson = endContract;

	override get operations() {
		return [
			this.createTable({
				columns: [
					col("authorId", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("body", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("createdAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						default: fn(sql`now()`),
						notNull: true,
					}),
					col("featured", "bool", {
						codecRef: { codecId: "pg/bool@1" },
						default: lit(false),
						notNull: true,
					}),
					col("id", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("number", "int4", { codecRef: { codecId: "pg/int4@1" }, notNull: true }),
					col("pinned", "bool", {
						codecRef: { codecId: "pg/bool@1" },
						default: lit(false),
						notNull: true,
					}),
					col("publishedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
					}),
					col("slug", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("status", "text", {
						codecRef: { codecId: "pg/text@1" },
						default: lit("draft"),
						notNull: true,
					}),
					col("summary", "text", { codecRef: { codecId: "pg/text@1" } }),
					col("title", "text", { codecRef: { codecId: "pg/text@1" }, notNull: true }),
					col("updatedAt", "timestamp(3)", {
						codecRef: { codecId: "pg/timestamp-date@1", typeParams: { precision: 3 } },
						notNull: true,
					}),
				],
				constraints: [
					primaryKey(["id"]),
					checkExpression("News_number_check", sql`(number > 0)`),
					checkExpression(
						"News_status_check",
						sql`(status = ANY (ARRAY['draft'::text, 'published'::text]))`,
					),
				],
				schema: "public",
				table: "News",
			}),
			this.createIndex({
				columns: ["authorId"],
				index: "News_authorId_idx",
				schema: "public",
				table: "News",
			}),
			this.createIndex({
				columns: ["number"],
				extras: { unique: true },
				index: "News_number_key",
				schema: "public",
				table: "News",
			}),
			this.createIndex({
				columns: ["status", "pinned", "publishedAt", "number"],
				index: "News_public_feed_idx",
				schema: "public",
				table: "News",
			}),
			this.createIndex({
				columns: ["slug"],
				extras: { unique: true },
				index: "News_slug_key",
				schema: "public",
				table: "News",
			}),
			this.addForeignKey({
				foreignKey: {
					columns: ["authorId"],
					name: "News_authorId_fkey",
					onDelete: "setNull",
					onUpdate: "cascade",
					references: { columns: ["id"], schema: "public", table: "user" },
				},
				schema: "public",
				table: "News",
			}),
		];
	}
}

MigrationCLI.run(import.meta.url, M);
