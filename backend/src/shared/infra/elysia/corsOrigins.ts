import { db } from "sql";
import { TAURI_ORIGINS } from "../tauri-origins";

const VARIANT_ORIGINS_TTL_MS = 60_000;

function normalizeOrigin(value: string | null | undefined): string | null {
	if (!value) return null;
	const trimmed = value.trim();
	if (!trimmed) return null;
	try {
		return new URL(trimmed).origin;
	} catch {
		return trimmed.replace(/\/+$/, "");
	}
}

export const staticTrustedOrigins = [
	...(process.env.CORS_WHITELIST?.split(",")
		.map(entry => normalizeOrigin(entry))
		.filter((entry): entry is string => Boolean(entry)) ?? []),
	...TAURI_ORIGINS,
];

const staticOriginSet = new Set(staticTrustedOrigins);

let cachedVariantOrigins = new Set<string>();
let cacheExpiresAt = 0;
let inFlightRefresh: Promise<string[]> | null = null;

export function invalidateVariantOriginsCache() {
	cacheExpiresAt = 0;
	void refreshVariantOrigins();
}

export function refreshVariantOrigins(): Promise<string[]> {
	if (inFlightRefresh) return inFlightRefresh;
	inFlightRefresh = (async () => {
		try {
			const rows = await db.orm.public.Variant.all();
			const origins = new Set<string>();
			for (const row of rows) {
				const origin = normalizeOrigin(row.siteUrl);
				if (origin) origins.add(origin);
			}
			cachedVariantOrigins = origins;
			cacheExpiresAt = Date.now() + VARIANT_ORIGINS_TTL_MS;
			return [...origins];
		} catch {
			return [...cachedVariantOrigins];
		} finally {
			inFlightRefresh = null;
		}
	})();
	return inFlightRefresh;
}

export function isAllowedCorsOrigin(request: Request): boolean {
	const origin = normalizeOrigin(request.headers.get("origin"));
	if (!origin) return false;
	if (staticOriginSet.has(origin)) return true;
	if (Date.now() >= cacheExpiresAt) {
		void refreshVariantOrigins();
	}
	return cachedVariantOrigins.has(origin);
}
