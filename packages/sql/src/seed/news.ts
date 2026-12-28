import { db } from "..";

export interface HistoricalNewsSeed {
	body: string;
	featured?: boolean;
	number: number;
	pinned?: boolean;
	publishedAt: Date;
	summary?: string | null;
	title: string;
}

export const historicalNews: HistoricalNewsSeed[] = [
	{
		body: "Aufklärung terá sua versão em papel e isto se estenderá à edição que já foi publicada!",
		number: 1,
		publishedAt: new Date("2014-06-26T00:00:00.000Z"),
		title: "Confirmado! Aufklärung terá sua versão em papel!",
	},
	{
		body: "Aufklärung registra seu próprio DOI e se filia ao CrossRef.",
		number: 2,
		publishedAt: new Date("2014-06-26T00:00:00.000Z"),
		title: "Aufklärung registra seu próprio DOI",
	},
	{
		body: "Aufklärung está orgulhosa de se tornar parte da família de produtos acadêmicos EBSCO!",
		number: 3,
		publishedAt: new Date("2014-06-26T00:00:00.000Z"),
		title: "Aufklärung está indexada pela EBSCO!",
	},
	{
		body: "Mostramos, em forma de gráfico, um relatório parcial de acessos ao site da revista.",
		number: 4,
		publishedAt: new Date("2014-09-05T00:00:00.000Z"),
		title: "Estatísticas de acessos",
	},
	{
		body: "Às 11:11:11 do dia 0 de Outubro de 2014, temos o prazer de anunciar a publicação de mais uma edição da Revista Aufklärung. Confira detalhes!",
		number: 5,
		publishedAt: new Date("2014-10-05T00:00:00.000Z"),
		title: "Nova edição publicada!",
	},
	{
		body: "Aufklärung completa 1 ano e comemora nas redes sociais!",
		number: 6,
		publishedAt: new Date("2015-01-09T00:00:00.000Z"),
		title: "Aufklärung: 1 ano de vida e nas redes sociais",
	},
	{
		body: "Relatório parcial de acessos gerado pelo Google Analytics.",
		number: 7,
		publishedAt: new Date("2015-01-09T00:00:00.000Z"),
		title: "Estatísticas parciais de acessos à revista",
	},
	{
		body: "A Revista Pensando, da Seção Permutas Eletrônicas de Revistas, publica mais uma edição. Confira a seguir.",
		number: 8,
		publishedAt: new Date("2015-04-01T00:00:00.000Z"),
		title: "Revista Pensando publica mais uma edição",
	},
	{
		body: "Aufklärung conseguiu aprovação e foi indexada pela ERIH PLUS em 24 de Junho de 2015.",
		number: 9,
		publishedAt: new Date("2015-06-24T00:00:00.000Z"),
		title: "Aufklärung é indexada em ERIH PLUS",
	},
	{
		body: "Aufklärung é indexada em CLASE: Citas Latinoamericanas en Ciencias Sociales y Humanidades - UNAM",
		number: 10,
		publishedAt: new Date("2015-08-10T00:00:00.000Z"),
		title: "Aufklärung é indexada em CLASE!",
	},
	{
		body: "Já estamos em contagem regressiva para o lançamento da próxima edição!",
		number: 11,
		publishedAt: new Date("2015-09-08T00:00:00.000Z"),
		title: "Contagem regressiva!",
	},
	{
		body: "v. 2, n. 2 publicado na data de 2 de Outubro de 2015!",
		number: 12,
		publishedAt: new Date("2015-10-02T00:00:00.000Z"),
		title: "Nova edição publicada!",
	},
	{
		body: "Aufklärung foi indexada no Web of Science, Thomson Reuters Master Journal List. Confira detalhes abaixo.",
		number: 13,
		publishedAt: new Date("2015-12-29T00:00:00.000Z"),
		title: "Aufklärung é indexada no Web of Science™ Thomson Reuters!",
	},
	{
		body: "Aufklärung garante originalidade dos seus artigos publicados com o uso do sistema antiplágio iThenticate.",
		number: 14,
		publishedAt: new Date("2016-04-12T00:00:00.000Z"),
		title: "Aufklärung is now powered by iThenticate: inovando sempre!",
	},
	{
		body: "Temos o prazer de anunciar a publicação de mais uma edição da Revista Aufklärung. Confira detalhes!",
		number: 15,
		publishedAt: new Date("2016-04-20T00:00:00.000Z"),
		title: "Nova edição publicada!",
	},
	{
		body: "Aufklärung se prepara para mais uma edição, e completa um ciclo de três anos ininterruptos de publicação!",
		number: 16,
		publishedAt: new Date("2016-10-06T00:00:00.000Z"),
		title: "Aufklärung se prepara para mais uma edição!",
	},
	{
		body: "v. 3 n. 2 acaba de ser publicado.",
		number: 17,
		publishedAt: new Date("2016-10-07T00:00:00.000Z"),
		title: "Nova edição publicada!",
	},
	{
		body: "Edição de Abril está a caminho. Aguardem em breve!",
		number: 18,
		publishedAt: new Date("2017-04-08T00:00:00.000Z"),
		title: "Edição de Abril está a caminho",
	},
	{
		body: "v. 4, n. 1 acaba de ser publicado.",
		number: 19,
		publishedAt: new Date("2017-04-29T00:00:00.000Z"),
		title: "v. 4, n. 1 publicado",
	},
	{
		body: "Uma edição especial com o tema Teoria Crítica, Política e Direito foi publicada.",
		number: 20,
		publishedAt: new Date("2017-05-07T00:00:00.000Z"),
		title: "v. 4, edição especial publicada",
	},
	{
		body: "Nova classificação da Revista Aufklärung para o ano de 2016!",
		number: 21,
		publishedAt: new Date("2017-06-10T00:00:00.000Z"),
		title: "Novo QUALIS da Revista Aufklärung!",
	},
	{
		body: "v. 4, n. 2 acaba de ser publicado.",
		number: 22,
		publishedAt: new Date("2017-08-03T00:00:00.000Z"),
		title: "v. 4, n. 2 publicado",
	},
	{
		body: "v. 5, n. 2 just published on Sep 30!",
		number: 23,
		publishedAt: new Date("2018-09-30T00:00:00.000Z"),
		title: "New edition published!",
	},
	{
		body: 'A Revista Aufklärung tem o prazer de comunicar sua APROVAÇÃO no Edital "Chamada CNPq/CAPES No 26/2017 – Programa Editorial" [441153/2017-8], no qual concorreu com centenas de outros periódicos. Para a Revista, isto traduz todo nosso cumprimento de critérios internacionais de qualidade na publicação científica de conteúdos acadêmicos.\n\nAgradecemos poder estar fazendo parte deste grupo seleto de revistas que são apoiadas diretamente pela CAPES/CNPq, órgãos de apoio e financiamento à pesquisa e publicação no Brasil, e estendemos esse reconhecimento aos autores e avaliadores que nos prestigiaram de forma eficaz.\n\nA Revista Aufklärung sente-se orgulhosa e manifesta sua satisfação pelo apoio Editorial, comprometendo-se cada vez mais em seguir com seu compromisso público de qualidade editorial.',
		featured: true,
		number: 24,
		publishedAt: new Date("2018-11-05T00:00:00.000Z"),
		summary:
			'Journal Aufklärung got APPROVAL in the Public Edict "Chamada CNPq/CAPES No 26/2017 – Programa Editorial" [441153/2017-8].',
		title: "Journal Aufklärung is now supported by CAPES/CNPq",
	},
];

export async function seedHistoricalNews() {
	for (const item of historicalNews) {
		const existing = await db.orm.public.News.where({ number: item.number }).first();
		const now = new Date();
		if (existing) {
			await db.orm.public.News.where({ id: existing.id }).update({
				body: item.body,
				featured: item.featured ?? false,
				pinned: item.pinned ?? false,
				publishedAt: item.publishedAt,
				status: "published",
				summary: item.summary ?? null,
				title: item.title,
				updatedAt: now,
			});
		} else {
			await db.orm.public.News.create({
				body: item.body,
				featured: item.featured ?? false,
				id: crypto.randomUUID(),
				number: item.number,
				pinned: item.pinned ?? false,
				publishedAt: item.publishedAt,
				status: "published",
				summary: item.summary ?? null,
				title: item.title,
				updatedAt: now,
			});
		}
	}
}
