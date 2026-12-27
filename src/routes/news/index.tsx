import { createFileRoute } from "@tanstack/react-router";
import { FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const newsItems = [
	{
		number: "24",
		title: "Journal Aufklärung is now supported by CAPES/CNPq",
		date: "2018-11-05",
		body: 'Journal Aufklärung got APPROVAL in the Public Edict "Chamada CNPq/CAPES No 26/2017 – Programa Editorial" [441153/2017-8].',
	},
	{
		number: "23",
		title: "New edition published!",
		date: "2018-09-30",
		body: "v. 5, n. 2 just published on Sep 30!",
	},
	{
		number: "22",
		title: "v. 4, n. 2 publicado",
		date: "2017-08-03",
		body: "v. 4, n. 2 acaba de ser publicado.",
	},
	{
		number: "21",
		title: "Novo QUALIS da Revista Aufklärung!",
		date: "2017-06-10",
		body: "Nova classificação da Revista Aufklärung para o ano de 2016!",
	},
	{
		number: "20",
		title: "v. 4, edição especial publicada",
		date: "2017-05-07",
		body: "Uma edição especial com o tema Teoria Crítica, Política e Direito foi publicada.",
	},
	{
		number: "19",
		title: "v. 4, n. 1 publicado",
		date: "2017-04-29",
		body: "v. 4, n. 1 acaba de ser publicado.",
	},
	{
		number: "18",
		title: "Edição de Abril está a caminho",
		date: "2017-04-08",
		body: "Edição de Abril está a caminho. Aguardem em breve!",
	},
	{
		number: "17",
		title: "Nova edição publicada!",
		date: "2016-10-07",
		body: "v. 3 n. 2 acaba de ser publicado.",
	},
	{
		number: "16",
		title: "Aufklärung se prepara para mais uma edição!",
		date: "2016-10-06",
		body: "Aufklärung se prepara para mais uma edição, e completa um ciclo de três anos ininterruptos de publicação!",
	},
	{
		number: "15",
		title: "Nova edição publicada!",
		date: "2016-04-20",
		body: "Temos o prazer de anunciar a publicação de mais uma edição da Revista Aufklärung. Confira detalhes!",
	},
	{
		number: "14",
		title: "Aufklärung is now powered by iThenticate: inovando sempre!",
		date: "2016-04-12",
		body: "Aufklärung garante originalidade dos seus artigos publicados com o uso do sistema antiplágio iThenticate.",
	},
	{
		number: "13",
		title: "Aufklärung é indexada no Web of Science™ Thomson Reuters!",
		date: "2015-12-29",
		body: "Aufklärung foi indexada no Web of Science, Thomson Reuters Master Journal List. Confira detalhes abaixo.",
	},
	{
		number: "12",
		title: "Nova edição publicada!",
		date: "2015-10-02",
		body: "v. 2, n. 2 publicado na data de 2 de Outubro de 2015!",
	},
	{
		number: "11",
		title: "Contagem regressiva!",
		date: "2015-09-08",
		body: "Já estamos em contagem regressiva para o lançamento da próxima edição!",
	},
	{
		number: "10",
		title: "Aufklärung é indexada em CLASE!",
		date: "2015-08-10",
		body: "Aufklärung é indexada em CLASE: Citas Latinoamericanas en Ciencias Sociales y Humanidades - UNAM",
	},
	{
		number: "9",
		title: "Aufklärung é indexada em ERIH PLUS",
		date: "2015-06-24",
		body: "Aufklärung conseguiu aprovação e foi indexada pela ERIH PLUS em 24 de Junho de 2015.",
	},
	{
		number: "8",
		title: "Revista Pensando publica mais uma edição",
		date: "2015-04-01",
		body: "A Revista Pensando, da Seção Permutas Eletrônicas de Revistas, publica mais uma edição. Confira a seguir.",
	},
	{
		number: "7",
		title: "Estatísticas parciais de acessos à revista",
		date: "2015-01-09",
		body: "Relatório parcial de acessos gerado pelo Google Analytics.",
	},
	{
		number: "6",
		title: "Aufklärung: 1 ano de vida e nas redes sociais",
		date: "2015-01-09",
		body: "Aufklärung completa 1 ano e comemora nas redes sociais!",
	},
	{
		number: "5",
		title: "Nova edição publicada!",
		date: "2014-10-05",
		body: "Às 11:11:11 do dia 0 de Outubro de 2014, temos o prazer de anunciar a publicação de mais uma edição da Revista Aufklärung. Confira detalhes!",
	},
	{
		number: "4",
		title: "Estatísticas de acessos",
		date: "2014-09-05",
		body: "Mostramos, em forma de gráfico, um relatório parcial de acessos ao site da revista.",
	},
	{
		number: "3",
		title: "Aufklärung está indexada pela EBSCO!",
		date: "2014-06-26",
		body: "Aufklärung está orgulhosa de se tornar parte da família de produtos acadêmicos EBSCO!",
	},
	{
		number: "2",
		title: "Aufklärung registra seu próprio DOI",
		date: "2014-06-26",
		body: "Aufklärung registra seu próprio DOI e se filia ao CrossRef.",
	},
	{
		number: "1",
		title: "Confirmado! Aufklärung terá sua versão em papel!",
		date: "2014-06-26",
		body: "Aufklärung terá sua versão em papel e isto se estenderá à edição que já foi publicada!",
	},
];

const NewsArchive = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.news.title");

	return (
		<>
			<LocationInfo>{t("aufklarung.news.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
				{newsItems.map(item => (
					<section key={item.number} className="border-b border-brand-border pb-4 mb-4 last-of-type:border-0 last-of-type:mb-0">
						<h3 className="text-[1.4em] font-semibold [font-variant:small-caps] mb-1">
							<CustomLink href={`/news/${item.number}`}>{item.title}</CustomLink>
						</h3>
						<div className="flex items-center gap-2 text-brand-muted-foreground mb-2">
							<FaCalendarAlt size={16} />
							<span>{item.date}</span>
						</div>
						<p className="mb-2 text-sm">{item.body}</p>
						<CustomLink href={`/news/${item.number}`} className="text-brand-accent font-bold hover:text-brand-secondary">
							{t("aufklarung.news.readMore")} <FaChevronRight className="ml-1" />
						</CustomLink>
					</section>
				))}
			</section>
		</>
	);
};

export const Route = createFileRoute("/news/")({
	component: NewsArchive,
});
