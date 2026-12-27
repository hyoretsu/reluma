import { QueryClient } from "@tanstack/react-query";

/**
 * Cliente de consulta compartilhado.
 *
 * Defaults de cache prontos para o backend:
 * - staleTime: dados considerados frescos por 5 minutos.
 * - gcTime: dados inativos removidos do cache após 10 minutos.
 * - retry: 2 tentativas com backoff em falhas transitórias.
 */
export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 1000 * 60 * 5,
			gcTime: 1000 * 60 * 10,
			retry: 2,
			refetchOnWindowFocus: false,
		},
	},
});
