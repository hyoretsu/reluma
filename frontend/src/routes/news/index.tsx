import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const newsItems = [
	{
		body: 'Journal Aufklärung got APPROVAL in the Public Edict "Chamada CNPq/CAPES No 26/2017 – Programa Editorial" [441153/2017-8].',
		date: "2018-11-05",
		number: "24",
		title: "Journal Aufklärung is now supported by CAPES/CNPq",
	},
	{
		body: "v. 5, n. 2 just published on Sep 30!",
		date: "2018-09-30",
		number: "23",
		title: "New edition published!",
	},
	{
		body: "v. 4, n. 2 acaba de ser publicado.",
		date: "2017-08-03",
		number: "22",
		title: "v. 4, n. 2 publicado",
	},
	{
		body: "Nova classificação da Revista Aufklärung para o ano de 2016!",
		date: "2017-06-10",
		number: "21",
		title: "Novo QUALIS da Revista Aufklärung!",
	},
	{
		body: "Uma edição especial com o tema Teoria Crítica, Política e Direito foi publicada.",
		date: "2017-05-07",
		number: "20",
		title: "v. 4, edição especial publicada",
	},
	{
		body: "v. 4, n. 1 acaba de ser publicado.",
		date: "2017-04-29",
		number: "19",
		title: "v. 4, n. 1 publicado",
	},
	{
		body: "Edição de Abril está a caminho. Aguardem em breve!",
		date: "2017-04-08",
		number: "18",
		title: "Edição de Abril está a caminho",
	},
	{
		body: "v. 3 n. 2 acaba de ser publicado.",
		date: "2016-10-07",
		number: "17",
		title: "Nova edição publicada!",
	},
	{
		body: "Aufklärung se prepara para mais uma edição, e completa um ciclo de três anos ininterruptos de publicação!",
		date: "2016-10-06",
		number: "16",
		title: "Aufklärung se prepara para mais uma edição!",
	},
	{
		body: "Temos o prazer de anunciar a publicação de mais uma edição da Revista Aufklärung. Confira detalhes!",
		date: "2016-04-20",
		number: "15",
		title: "Nova edição publicada!",
	},
	{
		body: "Aufklärung garante originalidade dos seus artigos publicados com o uso do sistema antiplágio iThenticate.",
		date: "2016-04-12",
		number: "14",
		title: "Aufklärung is now powered by iThenticate: inovando sempre!",
	},
	{
		body: "Aufklärung foi indexada no Web of Science, Thomson Reuters Master Journal List. Confira detalhes abaixo.",
		date: "2015-12-29",
		number: "13",
		title: "Aufklärung é indexada no Web of Science™ Thomson Reuters!",
	},
	{
		body: "v. 2, n. 2 publicado na data de 2 de Outubro de 2015!",
		date: "2015-10-02",
		number: "12",
		title: "Nova edição publicada!",
	},
	{
		body: "Já estamos em contagem regressiva para o lançamento da próxima edição!",
		date: "2015-09-08",
		number: "11",
		title: "Contagem regressiva!",
	},
	{
		body: "Aufklärung é indexada em CLASE: Citas Latinoamericanas en Ciencias Sociales y Humanidades - UNAM",
		date: "2015-08-10",
		number: "10",
		title: "Aufklärung é indexada em CLASE!",
	},
	{
		body: "Aufklärung conseguiu aprovação e foi indexada pela ERIH PLUS em 24 de Junho de 2015.",
		date: "2015-06-24",
		number: "9",
		title: "Aufklärung é indexada em ERIH PLUS",
	},
	{
		body: "A Revista Pensando, da Seção Permutas Eletrônicas de Revistas, publica mais uma edição. Confira a seguir.",
		date: "2015-04-01",
		number: "8",
		title: "Revista Pensando publica mais uma edição",
	},
	{
		body: "Relatório parcial de acessos gerado pelo Google Analytics.",
		date: "2015-01-09",
		number: "7",
		title: "Estatísticas parciais de acessos à revista",
	},
	{
		body: "Aufklärung completa 1 ano e comemora nas redes sociais!",
		date: "2015-01-09",
		number: "6",
		title: "Aufklärung: 1 ano de vida e nas redes sociais",
	},
	{
		body: "Às 11:11:11 do dia 0 de Outubro de 2014, temos o prazer de anunciar a publicação de mais uma edição da Revista Aufklärung. Confira detalhes!",
		date: "2014-10-05",
		number: "5",
		title: "Nova edição publicada!",
	},
	{
		body: "Mostramos, em forma de gráfico, um relatório parcial de acessos ao site da revista.",
		date: "2014-09-05",
		number: "4",
		title: "Estatísticas de acessos",
	},
	{
		body: "Aufklärung está orgulhosa de se tornar parte da família de produtos acadêmicos EBSCO!",
		date: "2014-06-26",
		number: "3",
		title: "Aufklärung está indexada pela EBSCO!",
	},
	{
		body: "Aufklärung registra seu próprio DOI e se filia ao CrossRef.",
		date: "2014-06-26",
		number: "2",
		title: "Aufklärung registra seu próprio DOI",
	},
	{
		body: "Aufklärung terá sua versão em papel e isto se estenderá à edição que já foi publicada!",
		date: "2014-06-26",
		number: "1",
		title: "Confirmado! Aufklärung terá sua versão em papel!",
	},
];

const NewsArchive = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.news.title");

	return (
		<>
			<LocationInfo>{t("aufklarung.news.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
				{newsItems.map(item => (
					<section
						className="border-brand-border mb-4 border-b pb-4 last-of-type:mb-0 last-of-type:border-0"
						key={item.number}
					>
						<h3 className="mb-1 text-[1.4em] font-semibold [font-variant:small-caps]">
							<CustomLink
								className="text-brand-accent hover:text-brand-secondary"
								href={`/news/${item.number}`}
							>
								{item.title}
							</CustomLink>
						</h3>
						<div className="text-brand-muted-foreground mb-2 flex items-center gap-2">
							<FaCalendarAlt size={16} />
							<span>{item.date}</span>
						</div>
						<p className="mb-2 text-sm">{item.body}</p>
						<CustomLink
							className="text-brand-accent hover:text-brand-secondary inline-flex items-center font-bold"
							href={`/news/${item.number}`}
						>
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
