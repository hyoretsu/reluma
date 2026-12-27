import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";
import { useAuthStore } from "@/stores/auth";
import { showToast } from "@/lib/toast";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

const loginSchema = z.object({
	email: z.string().email("O e-mail inserido é inválido, tente novamente."),
	password: z.string().min(1, "Por favor, insira sua senha."),
});

const Login = () => {
	const { t } = useTranslation();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState(false);

	const signIn = useAuthStore.getState().signIn;

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError(null);
		const result = loginSchema.safeParse({ email, password });
		if (!result.success) {
			setError(result.error.issues[0]?.message ?? "Ocorreu um erro.");
			return;
		}
		setPending(true);
		try {
			await signIn({
				email,
				password,
				invalidCredentialsMessage: "E-mail ou senha inválidos.",
				defaultUserName: "Demo user",
			});
			const storeError = useAuthStore.getState().error;
			if (storeError) {
				setError(storeError);
				return;
			}
			showToast.success("Sessão iniciada com sucesso.");
		} catch {
			setError("Ocorreu um erro ao tentar acessar.");
		} finally {
			setPending(false);
		}
	};

	return (
		<>
			<LocationInfo>Acesso</LocationInfo>
			<section className="mx-auto max-w-md px-4 py-6 sm:px-6 lg:px-8">
				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<TextField
							id="email"
							name="email"
							autoComplete="email"
							type="email"
							placeholder="exemplo@gmail.com"
							label={t("aufklarung.login.email")}
							value={email}
							onValueChange={setEmail}
							required
						/>
					</div>
					<div>
						<TextField
							id="password"
							name="password"
							autoComplete="current-password"
							type="password"
							label={t("aufklarung.login.password")}
							value={password}
							onValueChange={setPassword}
							required
						/>
					</div>
					{error && <p className="text-sm text-[#d32f2f]">{error}</p>}
					<CustomLink href="/forgot_password" className="text-brand-accent text-sm hover:text-brand-secondary">
						{t("aufklarung.login.forgotPassword")}
					</CustomLink>
					<Button type="submit" disabled={pending}>
						{t("aufklarung.login.submit")}
					</Button>
				</form>
				<p className="mt-4 text-sm">
					{t("aufklarung.login.noAccount")}{" "}
					<CustomLink href="/register" className="text-brand-accent font-bold hover:text-brand-secondary">
						{t("aufklarung.login.registerLink")}
					</CustomLink>
				</p>
			</section>
		</>
	);
};

export const Route = createFileRoute("/login/")({
	component: Login,
});
