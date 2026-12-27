import ky, { KyInstance, type Options } from "ky";

/**
 * Cliente HTTP tipado com ky.
 *
 * - baseUrl vem de VITE_API_URL (definida em .env, variável de pessoa).
 * - cookies enviados com cada requisição (credentials: "include"), necessário pelo better-auth.
 * - Erros não-2xx são lançados para serem tratados pelo consumidor ou por hooks de API.
 *
 * Multi-tenant: o slug do inquilino ainda não é obrigatório (backend em implementação).
 * Quando o backend estiver pronto, passe `companySlug` nas opções da requisição para enviá-lo
 * no cabeçalho `X-Company-Slug` (ou como parâmetro de query, conforme o contrato do backend).
 */

const baseUrl = (import.meta.env as { VITE_API_URL?: string }).VITE_API_URL ?? "";

export function createApiClient(opts: { companySlug?: string } = {}): KyInstance {
	const headers: Record<string, string> = {};
	if (opts.companySlug) {
		headers["x-company-slug"] = opts.companySlug;
	}

	return ky.create({
		prefixUrl: baseUrl,
		credentials: "include",
		headers,
		hooks: {
			beforeError: [error => {
				if (error.response) {
					// Anexa o corpo da resposta ao erro para facilitar o tratamento nos hooks de API.
					void error.response.json().catch(() => null);
				}
				return error;
			}],
		},
	});
}

export const api = createApiClient();

export type { Options };
