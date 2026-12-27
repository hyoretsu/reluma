import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
	basePath: "/auth",
	baseURL: ((import.meta as unknown) as { env?: { VITE_API_URL?: string } })?.env?.VITE_API_URL ?? "",
	fetchOptions: {
		credentials: "include",
	},
	plugins: [inferAdditionalFields({ user: { role: { input: false, type: "string" } } })],
});
export type AuthSession = ReturnType<typeof authClient.useSession>;
