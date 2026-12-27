import { createFileRoute, notFound } from "@tanstack/react-router";
import { FaCalendarAlt } from "react-icons/fa";
import LocationInfo from "@/components/LocationInfo";

const newsItems: Record<string, { title: string; date: string; body: string }> = {
	"1": {
		body: "Aufklärung terá sua versão em papel e isto se estenderá à edição que já foi publicada!",
		date: "2014-06-26",
		title: "Confirmado! Aufklärung terá sua versão em papel!",
	},
	"2": {
		body: "Aufklärung registra seu próprio DOI e se filia ao CrossRef.",
		date: "2014-06-26",
		title: "Aufklärung registra seu próprio DOI",
	},
	"3": {
		body: "Aufklärung está orgulhosa de se tornar parte da família de produtos acadêmicos EBSCO!",
		date: "2014-06-26",
		title: "Aufklärung está indexada pela EBSCO!",
	},
	"4": {
		body: "Mostramos, em forma de gráfico, um relatório parcial de acessos ao site da revista.",
		date: "2014-09-05",
		title: "Estatísticas de acessos",
	},
	"5": {
		body: "Às 11:11:11 do dia 0 de Outubro de 2014, temos o prazer de anunciar a publicação de mais uma edição da Revista Aufklärung. Confira detalhes!",
		date: "2014-10-05",
		title: "Nova edição publicada!",
	},
	"6": {
		body: "Aufklärung completa 1 ano e comemora nas redes sociais!",
		date: "2015-01-09",
		title: "Aufklärung: 1 ano de vida e nas redes sociais",
	},
	"7": {
		body: "Relatório parcial de acessos gerado pelo Google Analytics.",
		date: "2015-01-09",
		title: "Estatísticas parciais de acessos à revista",
	},
	"8": {
		body: "A Revista Pensando, da Seção Permutas Eletrônicas de Revistas, publica mais uma edição. Confira a seguir.",
		date: "2015-04-01",
		title: "Revista Pensando publica mais uma edição",
	},
	"9": {
		body: "Aufklärung conseguiu aprovação e foi indexada pela ERIH PLUS em 24 de Junho de 2015.",
		date: "2015-06-24",
		title: "Aufklärung é indexada em ERIH PLUS",
	},
	"10": {
		body: "Aufklärung é indexada em CLASE: Citas Latinoamericanas en Ciencias Sociales y Humanidades - UNAM",
		date: "2015-08-10",
		title: "Aufklärung é indexada em CLASE!",
	},
	"11": {
		body: "Já estamos em contagem regressiva para o lançamento da próxima edição!",
		date: "2015-09-08",
		title: "Contagem regressiva!",
	},
	"12": {
		body: "v. 2, n. 2 publicado na data de 2 de Outubro de 2015!",
		date: "2015-10-02",
		title: "Nova edição publicada!",
	},
	"13": {
		body: "Aufklärung foi indexada no Web of Science, Thomson Reuters Master Journal List. Confira detalhes abaixo.",
		date: "2015-12-29",
		title: "Aufklärung é indexada no Web of Science™ Thomson Reuters!",
	},
	"14": {
		body: "Aufklärung garante originalidade dos seus artigos publicados com o uso do sistema antiplágio iThenticate.",
		date: "2016-04-12",
		title: "Aufklärung is now powered by iThenticate: inovando sempre!",
	},
	"15": {
		body: "Temos o prazer de anunciar a publicação de mais uma edição da Revista Aufklärung. Confira detalhes!",
		date: "2016-04-20",
		title: "Nova edição publicada!",
	},
	"16": {
		body: "Aufklärung se prepara para mais uma edição, e completa um ciclo de três anos ininterruptos de publicação!",
		date: "2016-10-06",
		title: "Aufklärung se prepara para mais uma edição!",
	},
	"17": {
		body: "v. 3 n. 2 acaba de ser publicado.",
		date: "2016-10-07",
		title: "Nova edição publicada!",
	},
	"18": {
		body: "Edição de Abril está a caminho. Aguardem em breve!",
		date: "2017-04-08",
		title: "Edição de Abril está a caminho",
	},
	"19": {
		body: "v. 4, n. 1 acaba de ser publicado.",
		date: "2017-04-29",
		title: "v. 4, n. 1 publicado",
	},
	"20": {
		body: "Uma edição especial com o tema Teoria Crítica, Política e Direito foi publicada.",
		date: "2017-05-07",
		title: "v. 4, edição especial publicada",
	},
	"21": {
		body: "Nova classificação da Revista Aufklärung para o ano de 2016!",
		date: "2017-06-10",
		title: "Novo QUALIS da Revista Aufklärung!",
	},
	"22": {
		body: "v. 4, n. 2 acaba de ser publicado.",
		date: "2017-08-03",
		title: "v. 4, n. 2 publicado",
	},
	"23": {
		body: "v. 5, n. 2 just published on Sep 30!",
		date: "2018-09-30",
		title: "New edition published!",
	},
	"24": {
		body: 'A Revista Aufklärung tem o prazer de comunicar sua APROVAÇÃO no Edital "Chamada CNPq/CAPES No 26/2017 – Programa Editorial" [441153/2017-8], no qual concorreu com centenas de outros periódicos. Para a Revista, isto traduz todo nosso cumprimento de critérios internacionais de qualidade na publicação científica de conteúdos acadêmicos.\n\nAgradecemos poder estar fazendo parte deste grupo seleto de revistas que são apoiadas diretamente pela CAPES/CNPq, órgãos de apoio e financiamento à pesquisa e publicação no Brasil, e estendemos esse reconhecimento aos autores e avaliadores que nos prestigiaram de forma eficaz.\n\nA Revista Aufklärung sente-se orgulhosa e manifesta sua satisfação pelo apoio Editorial, comprometendo-se cada vez mais em seguir com seu compromisso público de qualidade editorial.',
		date: "2018-11-05",
		title: "Journal Aufklärung is now supported by CAPES/CNPq",
	},
};

const News = () => {
	const { number } = Route.useParams();
	const item = newsItems[number];

	document.title = item.title;

	return (
		<>
			<LocationInfo>{item.title}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
				<h2 className="mb-2 text-[1.4em] font-bold">{item.title}</h2>
				<div className="text-brand-muted-foreground mb-4 flex items-center gap-2">
					<FaCalendarAlt size={16} />
					<span>{item.date}</span>
				</div>
				{item.body.split("\n\n").map((paragraph, idx) => (
					<p className="mb-4 text-sm whitespace-pre-line" key={idx}>
						{paragraph}
					</p>
				))}
			</section>
		</>
	);
};

export const Route = createFileRoute("/news/$number/")({
	component: News,
	loader: ({ params }) => {
		if (!Object.hasOwn(newsItems, params.number)) throw notFound();
	},
});
