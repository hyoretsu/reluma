import legacyClient from "./client-api";

export interface ThemeColorSet {
	accent: string;
	accentForeground: string;
	background: string;
	border: string;
	card: string;
	cardForeground: string;
	destructive: string;
	foreground: string;
	input: string;
	muted: string;
	mutedForeground: string;
	popover: string;
	popoverForeground: string;
	primary: string;
	primaryForeground: string;
	ring: string;
	secondary: string;
	secondaryForeground: string;
	success: string;
	surfaceSunken: string;
	warning: string;
}

export interface Branding {
	slug: string;
	name: string;
	logoUrl: string | null;
	themeColors: { light: ThemeColorSet; dark: ThemeColorSet };
	defaultTheme: "light" | "dark";
	allowThemeToggle: boolean;
	footerText: string | null;
	siteUrl: string | null;
}

export interface JournalVariant {
	slug: string;
	name: string;
	logoUrl?: string;
	siteUrl?: string;
}

/** Prefers the journal's custom domain (`siteUrl`) over the portal slug path (`/${slug}`). */
export function journalUrl(variant: Pick<JournalVariant, "slug" | "siteUrl">): string {
	return variant.siteUrl?.trim() || `/${variant.slug}`;
}

export async function getBranding(opts?: { slug?: string; host?: string }): Promise<Branding> {
	const host = opts?.host ?? (typeof window !== "undefined" ? window.location.hostname : undefined);
	const params: Record<string, string> = {};
	if (opts?.slug) params.slug = opts.slug;
	else if (host) params.host = host;

	const response = await legacyClient<Branding>({
		method: "GET",
		params,
		url: "/branding",
	});
	return response.data;
}

export async function listJournalVariants(): Promise<JournalVariant[]> {
	const response = await legacyClient<JournalVariant[]>({
		method: "GET",
		url: "/branding/variants",
	});
	return response.data;
}
