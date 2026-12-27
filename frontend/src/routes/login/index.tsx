import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { toast } from "@/lib/toast";
import { useAuthStore } from "@/stores/auth";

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
				defaultUserName: "Demo user",
				email,
				invalidCredentialsMessage: "E-mail ou senha inválidos.",
				password,
			});
			const storeError = useAuthStore.getState().error;
			if (storeError) {
				setError(storeError);
				return;
			}
			toast.success("Sessão iniciada com sucesso.");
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
				<form className="space-y-4" onSubmit={handleSubmit}>
					<div>
						<TextField
							autoComplete="email"
							id="email"
							label={t("aufklarung.login.email")}
							name="email"
							onValueChange={setEmail}
							placeholder="exemplo@gmail.com"
							required
							type="email"
							value={email}
						/>
					</div>
					<div>
						<TextField
							autoComplete="current-password"
							id="password"
							label={t("aufklarung.login.password")}
							name="password"
							onValueChange={setPassword}
							required
							type="password"
							value={password}
						/>
					</div>
					{error && <p className="text-sm text-[#d32f2f]">{error}</p>}
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary text-sm"
						href="/forgot_password"
					>
						{t("aufklarung.login.forgotPassword")}
					</CustomLink>
					<Button disabled={pending} type="submit">
						{t("aufklarung.login.submit")}
					</Button>
				</form>
				<p className="mt-4 text-sm">
					{t("aufklarung.login.noAccount")}{" "}
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary font-bold"
						href="/register"
					>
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
