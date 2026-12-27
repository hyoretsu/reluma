import type { TxClient } from "@/shared/repositories/UnitOfWork";
import type { BrandingReturn, BrandingVariantItem, GetBrandingQuery, ThemeColors, ThemeMode } from "../dtos";

const DEFAULT_THEME_COLORS: ThemeColors = {
	dark: {
		accent: "#f70",
		accentForeground: "#000",
		background: "#121212",
		border: "#444",
		card: "#1a1a1a",
		cardForeground: "#f5f5f5",
		destructive: "#ff6b57",
		foreground: "#f5f5f5",
		input: "#333",
		muted: "#222",
		mutedForeground: "#aaa",
		popover: "#1a1a1a",
		popoverForeground: "#f5f5f5",
		primary: "#f70",
		primaryForeground: "#000",
		ring: "#f70",
		secondary: "#479",
		secondaryForeground: "#fff",
		success: "#25d366",
		surfaceSunken: "#2a2a2a",
		warning: "#ffb800",
	},
	light: {
		accent: "#f70",
		accentForeground: "#fff",
		background: "#fff",
		border: "#ddd",
		card: "#fff",
		cardForeground: "#0007",
		destructive: "#c71552",
		foreground: "#0007",
		input: "#ddd",
		muted: "#f5f5f5",
		mutedForeground: "#555",
		popover: "#fff",
		popoverForeground: "#0007",
		primary: "#f70",
		primaryForeground: "#fff",
		ring: "#f70",
		secondary: "#479",
		secondaryForeground: "#fff",
		success: "#1cb85a",
		surfaceSunken: "#eee",
		warning: "#f5ba00",
	},
};

function normalizeHost(value: string | undefined | null): string | null {
	if (!value) return null;
	const trimmed = value.trim().toLowerCase();
	if (!trimmed) return null;
	try {
		return new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`).hostname;
	} catch {
		return null;
	}
}

export class GetBranding {
	constructor(private readonly db: TxClient) {}

	async list(): Promise<BrandingVariantItem[]> {
		const rows = await this.db.orm.public.Variant.orderBy(v => v.name.asc()).all();
		return rows.map(variant => ({
			logoUrl: variant.logoUrl ?? undefined,
			name: variant.name,
			siteUrl: variant.siteUrl ?? undefined,
			slug: variant.slug,
		}));
	}

	async execute(query: GetBrandingQuery = {}, requestHost?: string): Promise<BrandingReturn> {
		let variant = query.slug
			? await this.db.orm.public.Variant.where({ slug: query.slug }).first()
			: null;

		if (!variant) {
			const host = normalizeHost(query.host ?? requestHost);
			if (host) {
				const all = await this.db.orm.public.Variant.all();
				variant = all.find(v => normalizeHost(v.siteUrl) === host) ?? null;
			}
		}

		if (!variant) {
			const envSlug = process.env.VARIANT ?? process.env.VARIANT_SLUG;
			variant = envSlug
				? await this.db.orm.public.Variant.where({ slug: envSlug }).first()
				: await this.db.orm.public.Variant.orderBy(v => v.slug.asc()).first();
		}

		const themeColors = (variant?.themeColors as ThemeColors | undefined) ?? DEFAULT_THEME_COLORS;
		const defaultTheme = (variant?.defaultTheme ?? "light") as ThemeMode;

		return {
			allowThemeToggle: variant?.allowThemeToggle ?? true,
			defaultTheme,
			footerText: variant?.footerText ?? undefined,
			logoUrl: variant?.logoUrl ?? undefined,
			name: variant?.name ?? "Aufklärung - Revista de Filosofia",
			siteUrl: variant?.siteUrl ?? undefined,
			slug: variant?.slug ?? "aufklarung",
			themeColors,
		};
	}
}
