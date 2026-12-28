import { createFileRoute } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/lib/toast";

const forgotPasswordSchema = z.object({
	email: z.string().email("O e-mail inserido é inválido, tente novamente."),
});

const ForgotPassword = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.forgotPassword.title");

	const [email, setEmail] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [sent, setSent] = useState(false);
	const [pending, setPending] = useState(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError(null);
		const result = forgotPasswordSchema.safeParse({ email });
		if (!result.success) {
			setError(result.error.issues[0]?.message ?? t("aufklarung.form.invalidEmail"));
			return;
		}
		setPending(true);
		try {
			const redirectTo = `${window.location.origin}/auth/reset-password`;
			const response = await authClient.requestPasswordReset({ email, redirectTo });
			if (response.error) {
				setError(response.error.message ?? t("ui.failed"));
				return;
			}
			setSent(true);
			toast.success(t("aufklarung.forgotPassword.sent"));
		} catch {
			setError(t("ui.failed"));
		} finally {
			setPending(false);
		}
	};

	return (
		<>
			<LocationInfo>{t("aufklarung.forgotPassword.title")}</LocationInfo>
			<section className="mx-auto max-w-md px-4 py-6 sm:px-6 lg:px-8">
				<p className="text-brand-muted-foreground mb-4 text-sm">
					{t("aufklarung.forgotPassword.description")}
				</p>
				{sent ? (
					<p className="border-brand-border rounded-lg border p-4 text-sm" role="status">
						{t("aufklarung.forgotPassword.sent")}
					</p>
				) : (
					<form className="space-y-4" onSubmit={handleSubmit}>
						<TextField
							autoComplete="email"
							id="email"
							label={t("aufklarung.forgotPassword.email")}
							name="email"
							onValueChange={setEmail}
							placeholder="exemplo@gmail.com"
							required
							type="email"
							value={email}
						/>
						{error && <p className="text-destructive text-sm">{error}</p>}
						<Button disabled={pending} type="submit">
							{t("aufklarung.forgotPassword.submit")}
						</Button>
					</form>
				)}
				<p className="mt-4 text-sm">
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary font-bold"
						href="/login"
					>
						{t("aufklarung.forgotPassword.backToLogin")}
					</CustomLink>
				</p>
			</section>
		</>
	);
};

export const Route = createFileRoute("/forgot_password/")({
	component: ForgotPassword,
});
