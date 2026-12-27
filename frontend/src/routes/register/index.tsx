import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { TextField } from "@/components/ui/TextField";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/lib/toast";

const universities = ["UFCG", "UFMG", "UFPA", "UFPB", "UFPE", "UFPI", "UFPR"];

const registerSchema = z
	.object({
		email: z.string().email("O e-mail inserido é inválido."),
		name: z.string().min(1, "Por favor, insira seu nome."),
		notification_agreement: z.boolean().optional(),
		password: z.string().min(8, "A senha precisa ter ao menos 8 caracteres."),
		privacy_agreement: z
			.boolean()
			.refine(v => v === true, "Você precisa concordar com os termos de privacidade."),
		repeat_password: z.string().min(1, "Por favor, repita sua senha."),
		surname: z.string().min(1, "Por favor, insira seu sobrenome."),
		university: z.string().min(1, "Por favor, selecione uma universidade."),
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
			email,
			name,
			notification_agreement: notificationAgreement,
			password,
			privacy_agreement: privacyAgreement,
			repeat_password: repeatPassword,
			surname,
			university,
		});
		if (!result.success) {
			setError(result.error.issues[0]?.message ?? "Ocorreu um erro.");
			return;
		}
		setPending(true);
		try {
			const resultAuth = await authClient.signUp.email({
				email,
				name: `${name} ${surname}`,
				password,
			});
			if (resultAuth.error) {
				setError(resultAuth.error.message ?? "Ocorreu um erro ao cadastrar.");
				return;
			}
			toast.success("Cadastro realizado.");
		} catch {
			setError("Ocorreu um erro ao tentar cadastrar.");
		} finally {
			setPending(false);
		}
	};

	return (
		<>
			<LocationInfo>{t("aufklarung.register.title")}</LocationInfo>
			<section className="mx-auto max-w-md px-4 py-6 sm:px-6 lg:px-8">
				<form className="space-y-4" onSubmit={handleSubmit}>
					<fieldset>
						<div>
							<TextField
								autoComplete="name"
								id="name"
								label={t("aufklarung.register.name")}
								name="name"
								onValueChange={setName}
								required
								value={name}
							/>
						</div>
						<div>
							<TextField
								autoComplete="family-name"
								id="surname"
								label={t("aufklarung.register.surname")}
								name="surname"
								onValueChange={setSurname}
								required
								value={surname}
							/>
						</div>
					</fieldset>
					<fieldset>
						<div>
							<TextField
								autoComplete="email"
								id="email"
								label={t("aufklarung.register.email")}
								name="email"
								onValueChange={setEmail}
								placeholder="exemplo@gmail.com"
								required
								type="email"
								value={email}
							/>
						</div>
						<div>
							<label className="mb-1 block text-sm font-medium" htmlFor="university">
								{t("aufklarung.register.university")}
							</label>
							<CustomSelect
								name="university"
								onChange={setUniversity}
								options={universities.map(u => ({ label: u, value: u }))}
								placeholder={t("aufklarung.register.university")}
								value={university}
							/>
						</div>
					</fieldset>
					<fieldset>
						<div>
							<TextField
								autoComplete="new-password"
								id="password"
								label={t("aufklarung.register.password")}
								name="password"
								onValueChange={setPassword}
								required
								type="password"
								value={password}
							/>
						</div>
						<div>
							<TextField
								autoComplete="new-password"
								id="repeat_password"
								label={t("aufklarung.register.repeatPassword")}
								name="repeat_password"
								onValueChange={setRepeatPassword}
								required
								type="password"
								value={repeatPassword}
							/>
						</div>
					</fieldset>
					<fieldset className="space-y-2">
						<div className="flex items-start gap-2">
							<Checkbox
								checked={privacyAgreement}
								id="privacy_agreement"
								name="privacy_agreement"
								onCheckedChange={checked => setPrivacyAgreement(checked === true)}
							/>
							<label className="text-sm leading-relaxed" htmlFor="privacy_agreement">
								{t("aufklarung.register.privacyAgreement")}{" "}
								<CustomLink
									className="text-brand-accent hover:text-brand-secondary"
									href="/privacy"
								>
									declaração de privacidade
								</CustomLink>
							</label>
						</div>
						<div className="flex items-start gap-2">
							<Checkbox
								checked={notificationAgreement}
								id="notification_agreement"
								name="notification_agreement"
								onCheckedChange={checked => setNotificationAgreement(checked === true)}
							/>
							<label className="text-sm" htmlFor="notification_agreement">
								{t("aufklarung.register.notificationAgreement")}
							</label>
						</div>
					</fieldset>
					{error && <p className="text-sm text-[#d32f2f]">{error}</p>}
					<Button disabled={pending} type="submit">
						{t("aufklarung.register.submit")}
					</Button>
				</form>
			</section>
		</>
	);
};

export const Route = createFileRoute("/register/")({
	component: Register,
});
