import Elysia, { t } from "elysia";
import { GlobalPlugin } from "@/shared/infra/elysia/global";
import { BrandingReturn, BrandingVariantItem, GetBrandingQuery } from "../../dtos";
import { GetBranding } from "../../useCases/GetBranding";

export const BrandingController = new Elysia({ detail: { tags: ["Branding"] }, prefix: "/branding" })
	.use(GlobalPlugin)
	.resolve(({ db }) => ({
		branding: new GetBranding(db),
	}))
	.get(
		"/",
		({ branding, query, request }) =>
			branding.execute(
				query,
				request.headers.get("origin") ?? request.headers.get("host") ?? undefined,
			),
		{
			query: GetBrandingQuery,
			response: { 200: BrandingReturn },
		},
	)
	.get("/variants", ({ branding }) => branding.list(), {
		response: { 200: t.Array(BrandingVariantItem) },
	});
