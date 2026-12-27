import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import CustomLink from "@/components/Link";

const Info = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.info.title");

	return (
		<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
			<h2 className="mb-4 text-xl font-bold">Informação para autores, leitores e bibliotecários</h2>
			<section className="mb-6">
				<h3 className="text-lg font-semibold">Para Leitores</h3>
				<p className="mb-2 text-sm">
					Convidamos os leitores a se cadastrarem no serviço de notificação de publicação da
					revista. Clique em <CustomLink href="/login">{t("aufklarung.register.title")}</CustomLink>{" "}
					no menu superior da página. O cadastro permitirá ao leitor receber o sumário via e-mail a
					cada edição publicada.
				</p>
			</section>
			<section className="mb-6">
				<h3 className="text-lg font-semibold">Para Autores</h3>
				<p className="mb-2 text-sm">
					Deseja enviar contribuições à revista? Convidamos todos a conferirem as informações
					disponíveis na seção <CustomLink href="/about">{t("aufklarung.about.title")}</CustomLink>,
					bem como as{" "}
					<CustomLink href="/submissions">{t("aufklarung.submissions.guidelines")}</CustomLink>. É
					necessário que os autores se cadastrem no sistema antes de submeterem um artigo; caso já
					tenha se cadastrado, basta acessar o sistema e iniciar o processo de submissão.
				</p>
			</section>
			<section>
				<h3 className="text-lg font-semibold">Para Bibliotecários</h3>
				<p className="mb-2 text-sm">
					Convidamos as bibliotecas a listar revistas de Acesso Livre em seus catálogos de revistas
					eletrônicas. Este sistema de publicação é desenvolvido também para ser hospedado e operado
					por bibliotecas, em apoio ao trabalho de publicação das revistas do seu corpo acadêmico.
					(saiba mais acessando a página oficial do{" "}
					<CustomLink href="http://pkp.sfu.ca/ojs">Open Journal Systems</CustomLink>)
				</p>
			</section>
		</section>
	);
};

export const Route = createFileRoute("/info/")({
	component: Info,
});
