import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { db } from "sql";
import { isAllowedCorsOrigin, refreshVariantOrigins } from "@/shared/infra/elysia/corsOrigins";

const createdIds: string[] = [];

describe("dynamic CORS origins from Variant.siteUrl", () => {
	beforeAll(async () => {
		const id = crypto.randomUUID();
		createdIds.push(id);
		await db.orm.public.Variant.create({
			id,
			name: "Custom Journal",
			siteUrl: "https://custom-journal.example.org/portal",
			slug: `cors-test-${id.slice(0, 8)}`,
			updatedAt: new Date(),
		});
		await refreshVariantOrigins();
	});

	afterAll(async () => {
		for (const id of createdIds) {
			await db.orm.public.Variant.where({ id }).delete();
		}
		await refreshVariantOrigins();
	});

	it("allows origin matching a persisted Variant.siteUrl", () => {
		const req = new Request("http://localhost:3333/health", {
			headers: { origin: "https://custom-journal.example.org" },
		});
		expect(isAllowedCorsOrigin(req)).toBe(true);
	});

	it("rejects unknown origins", () => {
		const req = new Request("http://localhost:3333/health", {
			headers: { origin: "https://evil.example.org" },
		});
		expect(isAllowedCorsOrigin(req)).toBe(false);
	});

	it("updates allowed origins after Variant.siteUrl changes and cache refreshes", async () => {
		const id = createdIds[0]!;
		await db.orm.public.Variant.where({ id }).update({
			siteUrl: "https://renamed-journal.example.org",
			updatedAt: new Date(),
		});
		await refreshVariantOrigins();

		expect(
			isAllowedCorsOrigin(
				new Request("http://localhost:3333/health", {
					headers: { origin: "https://renamed-journal.example.org" },
				}),
			),
		).toBe(true);
		expect(
			isAllowedCorsOrigin(
				new Request("http://localhost:3333/health", {
					headers: { origin: "https://custom-journal.example.org" },
				}),
			),
		).toBe(false);
	});
});
