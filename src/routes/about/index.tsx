import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const About = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.about.title");

	return (
		<>
			<LocationInfo>{t("aufklarung.about.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
				<h4 className="text-lg font-semibold">Foco e Escopo</h4>
				<p className="mb-4 text-sm">
					<strong>Aufklärung, revista de filosofia</strong> (Qualis B1, DOI 10.18012/ARF), tem foco na
					publicação de artigos na área de filosofia, ou que sejam relevantes para a pesquisa na mesma.
					Tem como objetivos: contribuir para a formação acadêmica de profissionais de filosofia e áreas
					afins; contribuir para a efetivação de políticas na área de filosofia, ao propiciar a divulgação
					de resultados originados a partir de pesquisas filosóficas voltadas para a pós-graduação com
					base em princípios éticos transparentes; e constituir-se como um espaço público para o debate
					entre pesquisadores do Brasil e do exterior.
				</p>
				<h4 className="text-lg font-semibold mt-6">Processo de Avaliação pelos Pares</h4>
				<p className="mb-4 text-sm">
					Essa revista é "peer reviewed", e segue o processo de avaliação cega (double blind review) por
					pares. Nesse processo, o artigo é avaliado por dois avaliadores, tendo em vista o cumprimento
					das políticas editoriais da revista, em geral, e das políticas de sessões, em particular. O
					artigo enviado ao avaliador é tornado cego, impossibilitando qualquer identificação por meio
					eletrônico, e submetido pelo sistema interno ou por email para 2 avaliadores especialistas na
					área temática do artigo. O resultado pode ser "aprovado", "reprovado" e "aprovado com
					modificações obrigatórias/sugeridas". Em caso de empate no resultado, o artigo é submetido a um
					terceiro avaliador para dirimir a dúvida. Com base no resultado da avaliação cega, a revista
					decide pela publicação ou não do artigo, considerando os itens de de originalidade, relevância e
					mérito científico especificamente dentro da área de atuação da revista, podendo sugerir
					agendamentos, em caso de aprovação, para edições futuras. Artigos de autores convidados não são
					avaliados pelo sistema de avaliação cega. Submissões reprovadas não poderão ser submetidas uma
					segunda vez à revista.
				</p>
				<h4 className="text-lg font-semibold mt-6">Periodicidade</h4>
				<p className="mb-4 text-sm">Periodicidade: Quadrimestral (2017)</p>
				<p className="mb-4 text-sm">Data das edições: Abril, Agosto e Dezembro</p>
				<p className="mb-4 text-sm">Fluxo de submissão de artigos: contínuo</p>
				<p className="mb-4 text-sm">
					*Adicionalmente, a qualquer tempo poderão ser lançados números temáticos, a critério da revista,
					e/ou a cargo de editores especiais, oriundos de eventos de expressão acadêmica que justifiquem a
					edição.
				</p>
				<h4 className="text-lg font-semibold mt-6">Política de Acesso Livre</h4>
				<p className="mb-4 text-sm">
					Esta revista oferece acesso livre imediato ao seu conteúdo, seguindo o princípio de que
					disponibilizar gratuitamente o conhecimento científico ao público proporciona maior
					democratização mundial do conhecimento. A Aufklärung oferece acesso livre e irrestrito aos
					usuários, não necessitando de cadastro prévio para leituras dos conteúdos publicados. Ela é
					regida por uma licença{" "}
					<CustomLink href="https://creativecommons.org/licenses/by/4.0/">
						Creative Commons Attribution 4.0 International (CC BY 4.0)
					</CustomLink>
				</p>
			</section>
		</>
	);
};

export const Route = createFileRoute("/about/")({
	component: About,
});
