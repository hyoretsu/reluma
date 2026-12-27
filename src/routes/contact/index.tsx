import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const Contact = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.contact.title");

	return (
		<>
			<LocationInfo>{t("aufklarung.contact.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
				<strong className="block mb-2">Revista Aufklärung</strong>
				<p className="mb-2 text-sm">Universidade Federal da Paraíba - UFPB</p>
				<p className="mb-2 text-sm">Centro de Ciências Humanas e Letras</p>
				<p className="mb-2 text-sm">Programa de Pós-Graduação em Filosofia</p>
				<p className="mb-6 text-sm">
					Cidade Universitária - Campus I, Bairro Castelo Branco, João Pessoa - PB
				</p>
				<h4 className="text-lg font-semibold mt-6">Contato Principal</h4>
				<div className="mb-2 text-sm">
					<p>Betto Leite da Silva</p>
					<p>Editor responsável</p>
					<p>Universidade Federal da Paraíba</p>
				</div>
				<span className="block mb-1 text-sm">Telefone</span>
				<div className="mb-4 text-sm">
					<p>+55 (83) 9.3216-7205</p>
				</div>
				<CustomLink href="mailto:revistaaufklarung@hotmail.com" className="text-brand-accent hover:text-brand-secondary">
					revistaaufklarung@hotmail.com
				</CustomLink>
				<h4 className="text-lg font-semibold mt-6">Contato para Suporte Técnico</h4>
				<div className="mb-2 text-sm">
					<p>Aran Leite de Gusmão</p>
				</div>
				<CustomLink href="mailto:hyoretsu@gmail.com" className="text-brand-accent hover:text-brand-secondary">
					hyoretsu@gmail.com
				</CustomLink>
			</section>
		</>
	);
};

export const Route = createFileRoute("/contact/")({
	component: Contact,
});
