import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";
import { authClient } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { TextField } from "@/components/ui/TextField";

const universities = ["UFCG", "UFMG", "UFPA", "UFPB", "UFPE", "UFPI", "UFPR"];

const registerSchema = z
	.object({
		name: z.string().min(1, "Por favor, insira seu nome."),
		surname: z.string().min(1, "Por favor, insira seu sobrenome."),
		email: z.string().email("O e-mail inserido é inválido."),
		university: z.string().min(1, "Por favor, selecione uma universidade."),
		password: z.string().min(1, "Por favor, insira sua senha."),
		repeat_password: z.string().min(1, "Por favor, repita sua senha."),
		privacy_agreement: z.boolean().refine(v => v === true, "Você precisa concordar com os termos de privacidade."),
		notification_agreement: z.boolean().optional(),
	})
	.refine(data => data.password === data.repeat_password, {
		message: "As senhas não são iguais.",
		path: ["repeat_password"],
	});

const Register = () => {
	const { t } = useTranslation();
	const [name, setName] = useState("");
	const [surname, setSurname] = useState("");
	const [email, setEmail] = useState("");
	const [university, setUniversity] = useState("");
	const [password, setPassword] = useState("");
	const [repeatPassword, setRepeatPassword] = useState("");
	const [privacyAgreement, setPrivacyAgreement] = useState(false);
	const [notificationAgreement, setNotificationAgreement] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError(null);
		const result = registerSchema.safeParse({
			name,
			surname,
			email,
			university,
			password,
			repeat_password: repeatPassword,
			privacy_agreement: privacyAgreement,
			notification_agreement: notificationAgreement,
		});
		if (!result.success) {
			setError(result.error.issues[0]?.message ?? "Ocorreu um erro.");
			return;
		}
		setPending(true);
		try {
			const resultAuth = await authClient.signUp.email({
				email,
				password,
				name: `${name} ${surname}`,
			});
			if (resultAuth.error) {
				setError(resultAuth.error.message ?? "Ocorreu um erro ao cadastrar.");
				return;
			}
			showToast.success(
				"Cadastro realizado. Verifique seu e-mail para confirmar a conta antes de fazer login.",
			);
		} catch {
			setError("Ocorreu um erro ao tentar cadastrar.");
		} finally {
			setPending(false);
		}
	};

	return (
		<>
			<LocationInfo>Cadastro</LocationInfo>
			<section className="mx-auto max-w-md px-4 sm:px-6 lg:px-8 py-6">
				<form onSubmit={handleSubmit} className="space-y-4">
					<fieldset>
						<div>
							<TextField
								id="name"
								name="name"
								autoComplete="name"
								label={t("aufklarung.register.name")}
								value={name}
								onValueChange={setName}
								required
							/>
						</div>
						<div>
							<TextField
								id="surname"
								name="surname"
								autoComplete="family-name"
								label={t("aufklarung.register.surname")}
								value={surname}
								onValueChange={setSurname}
								required
							/>
						</div>
					</fieldset>
					<fieldset>
						<div>
							<TextField
								id="email"
								name="email"
								autoComplete="email"
								type="email"
								placeholder="exemplo@gmail.com"
								label={t("aufklarung.register.email")}
								value={email}
								onValueChange={setEmail}
								required
							/>
						</div>
						<div>
							<label htmlFor="university" className="block text-sm font-medium mb-1">
								{t("aufklarung.register.university")}
							</label>
							<CustomSelect
								name="university"
								value={university}
								onChange={setUniversity}
								options={universities.map(u => ({ label: u, value: u }))}
								placeholder={t("aufklarung.register.university")}
							/>
						</div>
					</fieldset>
					<fieldset>
						<div>
							<TextField
								id="password"
								name="password"
								autoComplete="new-password"
								type="password"
								label={t("aufklarung.register.password")}
								value={password}
								onValueChange={setPassword}
								required
							/>
						</div>
						<div>
							<TextField
								id="repeat_password"
								name="repeat_password"
								autoComplete="new-password"
								type="password"
								label={t("aufklarung.register.repeatPassword")}
								value={repeatPassword}
								onValueChange={setRepeatPassword}
								required
							/>
						</div>
					</fieldset>
					<fieldset className="space-y-2">
						<div className="flex items-start gap-2">
							<Checkbox
								id="privacy_agreement"
								name="privacy_agreement"
								checked={privacyAgreement}
								onCheckedChange={checked => setPrivacyAgreement(checked === true)}
							/>
							<label htmlFor="privacy_agreement" className="text-sm leading-relaxed">
								{t("aufklarung.register.privacyAgreement")}{" "}
								<CustomLink href="/privacy" className="text-brand-accent hover:text-brand-secondary">
									declaração de privacidade
								</CustomLink>
							</label>
						</div>
						<div className="flex items-start gap-2">
							<Checkbox
								id="notification_agreement"
								name="notification_agreement"
								checked={notificationAgreement}
								onCheckedChange={checked => setNotificationAgreement(checked === true)}
							/>
							<label htmlFor="notification_agreement" className="text-sm">
								{t("aufklarung.register.notificationAgreement")}
							</label>
						</div>
					</fieldset>
					{error && <p className="text-sm text-[#d32f2f]">{error}</p>}
					<Button type="submit" disabled={pending}>
						{pending ? "Cadastrando..." : t("aufklarung.register.submit")}
					</Button>
				</form>
			</section>
		</>
	);
};

export const Route = createFileRoute("/register/")({
	component: Register,
});
