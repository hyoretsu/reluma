import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FaCheck } from "react-icons/fa";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const Submissions = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.submissions.title");

	return (
		<>
			<LocationInfo>{t("aufklarung.submissions.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
				<div className="mb-6">
					<p className="text-sm">
						<CustomLink
							href="https://periodicos.ufpb.br/ojs2/index.php/arf/submission/wizard"
							rel="noopener noreferrer"
							target="_blank"
						>
							{t("aufklarung.submissions.newSubmission")}
						</CustomLink>{" "}
						ou{" "}
						<CustomLink
							href="https://periodicos.ufpb.br/ojs2/index.php/arf/submissions"
							rel="noopener noreferrer"
							target="_blank"
						>
							{t("aufklarung.submissions.pendingSubmissions")}
						</CustomLink>
						.
					</p>
				</div>

				<section className="mb-6">
					<h2 className="mb-2 text-xl font-bold">{t("aufklarung.submissions.conditions")}</h2>
					<p className="mb-4 text-sm">{t("aufklarung.submissions.conditionsText")}</p>
					<ol className="list-decimal space-y-3 pl-6 text-sm">
						<li className="flex gap-3">
							<FaCheck className="text-brand-accent mt-0.5 shrink-0" />
							<span>
								A contribuição é: <strong>original e inédita</strong> e{" "}
								<strong>
									não está sendo simultaneamente submetida para avaliação e publicação a
									outra revista
								</strong>
								. Caso esteja, deve-se justificar em "Comentários ao editor" a atual situação
								da submissão.
							</span>
						</li>
						<li className="flex gap-3">
							<FaCheck className="text-brand-accent mt-0.5 shrink-0" />
							<span>
								O arquivo da submissão está em formato Microsoft Word, LibreOffice ou RTF.
							</span>
						</li>
						<li className="flex gap-3">
							<FaCheck className="text-brand-accent mt-0.5 shrink-0" />
							<span>URLs para as referências foram informadas quando possível.</span>
						</li>
						<li className="flex gap-3">
							<FaCheck className="text-brand-accent mt-0.5 shrink-0" />
							<span>
								O arquivo de texto:
								<ul className="mt-1 list-disc space-y-1 pl-4">
									<li>tem espaço de 1,5 e fonte de tamanho 12</li>
									<li>
										emprega <em>itálico</em> ao invés de <u>sublinhado</u> (exceto em
										endereços URL)
									</li>
									<li>
										emprega <em>itálico</em> ao invés de <strong>negrito</strong> em todas
										as partes do texto, incluindo as referências
									</li>
									<li>
										tem suas figuras e tabelas inseridas no próprio texto, quando for o
										caso
									</li>
									<li>
										todos os títulos e subtítulos estão em fonte normal (não estão em
										caixa alta/letra maiúscula)
									</li>
								</ul>
							</span>
						</li>
						<li className="flex gap-3">
							<FaCheck className="text-brand-accent mt-0.5 shrink-0" />
							<span>
								O texto segue os padrões de estilo e requisitos bibliográficos descritos em{" "}
								<CustomLink href="#diretrizes">
									{t("aufklarung.submissions.guidelines")}
								</CustomLink>
								.
							</span>
						</li>
						<li className="flex gap-3">
							<FaCheck className="text-brand-accent mt-0.5 shrink-0" />
							<span>
								Em caso de submissão a uma seção com avaliação pelos pares, (ex.: Seção{" "}
								<em>Artigos</em>) as instruções disponíveis em{" "}
								<CustomLink href="/submissions/blind_review">
									{t("aufklarung.submissions.blindReview")}
								</CustomLink>{" "}
								foram seguidas.
							</span>
						</li>
						<li className="flex gap-3">
							<FaCheck className="text-brand-accent mt-0.5 shrink-0" />
							<span>
								A submissão inclui todos os dados pessoais do Formulário de Cadastro no site
								da Revista, tal como:
								<ul className="mt-1 list-disc space-y-1 pl-4">
									<li>afiliação institucional;</li>
									<li>titulação;</li>
									<li>endereço;</li>
									<li>e-mail;</li>
									<li>biografia resumida</li>
									<li>dados de coautores, quando for o caso</li>
								</ul>
							</span>
						</li>
						<li className="flex gap-3">
							<FaCheck className="text-brand-accent mt-0.5 shrink-0" />
							<span>
								O autor oferece:
								<ul className="mt-1 list-disc space-y-1 pl-4">
									<li>
										um link para a confirmação das informações de CV (
										<em>Curriculum vitae</em>) na Plataforma de Currículo LATES,
										dispensável para autores estrangeiros sem vínculo institucional ou com
										pesquisas financiadas no Brasil
									</li>
									<li>um link de registro na Plataforma ORCID.</li>
								</ul>
								O nome de autor usado na submissão deve ser o mesmo usado nos registros
								públicos dessas plataformas.
							</span>
						</li>
					</ol>
				</section>

				<section className="mb-6" id="diretrizes">
					<h2 className="mb-2 text-xl font-bold">{t("aufklarung.submissions.guidelines")}</h2>
					<ol className="list-decimal space-y-4 pl-6 text-sm">
						<li>
							<span className="font-semibold">Formatação</span>
							<ul className="mt-2 list-disc space-y-2 pl-4">
								<li>
									O manuscrito deve ter o formato .doc, .rtf ou .odt, nunca .pdf, e conter
									entre 15 e 25 laudas. O tamanho da página deve ser A4. As margens esquerda
									e superior de 3 cm e direita e inferior de 2 cm. O espaçamento entre as
									linhas deve ser de 1.5 pt. A fonte geral deve ser Times New Roman, de
									tamanho 12 pt. As notas de rodapé, assim como citações, devem ser
									formatadas automaticamente, com tamanho 10 pt. Títulos e subtítulos devem
									estar em negrito.
								</li>
								<li>
									O manuscrito deve conter as seguintes partes: título; resumo, acompanhado
									de 3 a 5 palavras-chave; traduções para inglês; corpo do artigo; e
									referências bibliográficas. Nota: os dados relativos às credenciais do
									autor devem ser enviados em arquivo separado, conforme instruído no item 2
									abaixo.
								</li>
								<li>
									O manuscrito deve ser original ou de revisão literária que atualize o
									estado da arte do tema, tratar de temática na área de Filosofia ou possuir
									vinculação com a área filosófica. Deve cumprir critérios gerais de
									qualidade e formatação, primando pela ética na publicação científica.
								</li>
							</ul>
						</li>
						<li>
							<span className="font-semibold">Procedimentos para submissão</span>
							<ul className="mt-2 list-disc space-y-2 pl-4">
								<li>
									Para submeter um artigo, o autor precisa criar uma conta na revista, cujo
									cadastro é permanente e servirá para futuras submissões, bem como
									acompanhamento de todo o processo de submissão do artigo.
								</li>
								<li>
									No ato da submissão do artigo, o autor deve enviar uma cópia do artigo sem
									identificação e um arquivo com suas credenciais como documento
									suplementar.
								</li>
								<li>
									Ao concluir o processo de submissão, o autor receberá automaticamente um
									e-mail de confirmação. Este email será o documento comprovatório de
									submissão, e servirá para os protocolos oficiais de comprovação para
									currículo.
								</li>
							</ul>
						</li>
						<li>
							<span className="font-semibold">Processo de avaliação e parecer</span>
							<p className="mt-2 text-sm">
								Os manuscritos serão avaliados pelo processo de{" "}
								<CustomLink href="/submissions/blind_review">
									avaliação cega dupla pelos pares (double blind peer review)
								</CustomLink>{" "}
								Os avaliadores podem ser membros do Conselho da Revista ou membros "ad hoc"
								escolhidos na Plataforma Lattes/CNPq pelo critério de titulação acadêmica
								igual ou superior à do autor avaliado, preferencialmente ligado a programa de
								pós-graduação com pesquisa na área. Revisões sugeridas de forma ou conteúdo
								devem ser providenciadas pelos autores no prazo estabelecido pela revista. O
								prazo desejado para avaliação dos textos é de até 30 dias. Textos reprovados
								não podem ser submetidos novamente para avaliação.
							</p>
						</li>
						<li>
							<span className="font-semibold">Modelos para elaboração de referências</span>
							<ul className="mt-2 list-disc space-y-2 pl-4">
								<li>
									As referências devem constar em ordem alfabética pelo sobrenome do
									primeiro autor.
								</li>
								<li>
									Os títulos de periódicos deverão ser escritos por extenso, e nunca devem
									ser abreviados.
								</li>
								<li>
									<span className="font-semibold">Exemplos:</span>
									<ul className="mt-1 list-disc pl-4">
										<li>
											<em>
												<strong>Livro com 1~3 autores</strong>
											</em>
											<p className="mt-1 text-sm">
												SOBRENOME, Nome. <em>Título da obra</em>. Edição. Local:
												Editora, data. Volume ou total de páginas. (Série ou Coleção)
											</p>
											<p className="mt-1 text-sm">
												<strong>Obs: </strong>Em documentos com até 3 autores, indicar
												os três separados por “;” (ponto e vírgula). Nunca utilizar
												"e", "and" ou "&";
											</p>
										</li>
										<li>
											<em>
												<strong>Livro com mais de 3 autores</strong>
											</em>
											<p className="mt-1 text-sm">
												SOBRENOME1, Nome1 et al. <em>Título da obra</em>. Edição.
												Local: Editora, data. Volume ou total de páginas. (Série ou
												Coleção)
											</p>
										</li>
										<li>
											<em>
												<strong>Capítulo de livro</strong>
											</em>
											<p className="mt-1 text-sm">
												SOBRENOME, Nome. Título do capítulo: subtítulo. In: SOBRENOME,
												Nome. <em>Título da obra</em>. Local: Editora, data. Páginas
												inicial-final do capítulo.
											</p>
										</li>
										<li>
											<em>
												<strong>Dissertações e Teses</strong>
											</em>
											<p className="mt-1 text-sm">
												SOBRENOME, Nome. Título da tese ou dissertação: subtítulo.
												Data de defesa. Total de páginas ou folhas. Dissertação ou
												Tese (Mestrado ou Doutorado em área de concentração) -
												Departamento ou Centro, Instituição, Local, ano de defesa.
											</p>
										</li>
										<li>
											<em>
												<strong>
													Trabalho apresentado em congressos, simpósios e similares
												</strong>
											</em>
											<p className="mt-1 text-sm">
												SOBRENOME, Nome. Título do trabalho. In:{" "}
												<em>Título do evento</em>, nº, data, local de realização.
												Canais... ou Resumos... ou Proceedings... Local de publicação:
												Editora, data. Páginas inicial-final do trabalho.
											</p>
											<p className="mt-1 text-sm">
												<strong>Obs: </strong>Em documentos com até 3 autores, indicar
												os três separados por “;” (ponto e vírgula). Nunca utilizar
												"e", "and" ou "&";
											</p>
										</li>
										<li>
											<em>
												<strong>Trabalhos acadêmicos e apostilas</strong>
											</em>
											<p className="mt-1 text-sm">
												SOBRENOME, Nome. <em>Título</em>: subtítulo. Local:
												Departamento, data. Número de páginas.
											</p>
											<p className="mt-1 text-sm">
												<strong>Obs:</strong> Trabalho de Conclusão de Curso ou
												Trabalho de Graduação ou Relatório de Estágio ou Apostila.
											</p>
										</li>
										<li>
											<em>
												<strong>
													Publicações periódicas (revistas científicas em geral,
													jornais)
												</strong>
											</em>
											<p className="mt-1 text-sm">
												SOBRENOME, Nome. Título do artigo.{" "}
												<em>Título do periódico</em>, Local, volume, número, páginas
												inicial-final do artigo, data.
											</p>
										</li>
										<li>
											<em>
												<strong>Sites da Internet</strong>
											</em>
											<p className="mt-1 text-sm">
												SOBRENOME, Nome ou AUTORIA INSTITUCIONAL. <em>Título</em>.
												Disponível em: endereço eletrônico. Acesso em: data.
											</p>
										</li>
									</ul>
								</li>
							</ul>
						</li>
						<li>
							<span className="font-semibold">Notas E Citações</span>
							<p className="mt-2 text-sm">
								Devem seguir a NBR 10520/2002 - ABNT, cujo guia para padronização de citações
								está disponível{" "}
								<CustomLink
									href="https://www.bco.ufscar.br/arquivos/manual-bco-nbr-10520-2002.pdf"
									rel="noopener noreferrer"
									target="_blank"
								>
									neste link
								</CustomLink>
								.
							</p>
						</li>
						<li>
							<span className="font-semibold">Prevenção contra plágio e outros</span>
							<p className="mt-2 text-sm">
								Todos os originais apresentados são previamente submetidos a motores de
								verificação de plágio. Em casos de percentagem superior a 40% os autores são
								convidados a se manifestarem sobre. A veracidade de fontes, conceitos e
								opiniões emitidos nos artigos são de responsabilidade dos autores.
							</p>
						</li>
					</ol>
				</section>

				<section className="mb-6">
					<h2 className="mb-2 text-xl font-bold">{t("aufklarung.submissions.sections")}</h2>
					<ul className="list-disc space-y-4 pl-6 text-sm">
						<li>
							<h4 className="font-semibold">Editorial</h4>
							<p className="mt-1">
								Seção administrada exclusivamente pelo editor principal e/ou editores
								especiais.
							</p>
						</li>
						<li>
							<h4 className="font-semibold">Artigos</h4>
							<p className="mt-1 text-sm">
								Os artigos submetidos para esta seção devem ser inéditos e, preferencialmente,
								resultado de pesquisas ou revisões acadêmicas relacionadas aos projetos de
								pesquisa dos autores. Devem estar relacionados com a área de abrangência da
								revista (Filosofia) ou áreas interdisciplinares, ou ainda versarem sobre uma
								livre revisão do estado da arte de temas considerados relevantes a partir das
								áreas de pesquisa dos autores, em particular. Todas as submissões devem seguir
								o padrão descrito nas{" "}
								<CustomLink href="#diretrizes">
									{t("aufklarung.submissions.guidelines")}
								</CustomLink>
								.
							</p>
						</li>
						<li>
							<h4 className="font-semibold">Entrevistas</h4>
							<p className="mt-1 text-sm">
								Seção destinada à publicação de entrevistas com pesquisadores de destaque na
								área acadêmica da revista, sobre temas de interesse para a comunidade
								filosófica que versem sobre questões da atualidade ou de pertinência
								histórica, ou considerados relevantes para a pesquisa filosófica em geral. Ela
								visa dar espaço a um debate profícuo e atualizado que, por vezes, são difíceis
								de serem sistematizados em forma de artigo ou ensaio.
							</p>
							<p className="mt-1 text-sm">
								Apresentação: As entrevistas devem conter um resumo em português e inglês,
								palavras-chave e keywords, além de uma apresentação do auto/tema da
								entrevista. O texto deverá conter a mesma formatação para artigos, descrita
								nas{" "}
								<CustomLink href="#diretrizes">
									{t("aufklarung.submissions.guidelines")}
								</CustomLink>
								.
							</p>
						</li>
						<li>
							<h4 className="font-semibold">Traduções</h4>
							<p className="mt-1 text-sm">
								Seção destinada à tradução de textos inéditos na área acadêmica da revista, ou
								considerados relevantes para a pesquisa filosófica em geral. Ela visa dar um
								suporte à ausência de traduções sistemáticas de textos de uso corrente em
								outras línguas que, por motivos diversos, tardam em aparecer traduzidos para a
								língua portuguesa. As traduções devem estar sempre acompanhadas de: suas
								publicações originais; e uma autorização expressa, em PDF, do autor/editora
								detentor dos direitos autorais, quando for o caso. Deve conter, no máximo, 30
								páginas, mas casos extras podem ser analisados. O texto será apreciado por um
								revisor do conselho editorial conhecedor da língua traduzida.
							</p>
							<p className="mt-1 text-sm">
								Apresentação: É necessário um resumo/comentário breve (de até 100 palavras e 3
								palavras-chaves) e suas traduções para o inglês. Deve seguir também a mesma
								formatação para artigos, descritos nas{" "}
								<CustomLink href="#diretrizes">
									{t("aufklarung.submissions.guidelines")}
								</CustomLink>
								.
							</p>
						</li>
						<li>
							<h4 className="font-semibold">Resenhas</h4>
							<p className="mt-1 text-sm">
								Esta seção tem por objetivo a apresentação crítica de obras relevantes na área
								de filosofia. A obra resenhada deve ter sido publicada há, no máximo, 5 anos,
								preferivelmente. Exceções serão consideradas e podem ser justificadas pela
								relevância da obra. Deve apresentar, além de uma descrição regular da obra,
								mas não necessariamente, uma intenção crítica com as posições defendidas pelo
								autor da obra resenhada.
							</p>
							<p className="mt-1 text-sm">
								Forma de apresentação: O texto deve ter um título, um resumo/comentário breve
								(de até 100 palavras e de 3 a 5 palavras-chaves) e suas traduções para o
								inglês (título, resumo e palavras-chave).
							</p>
						</li>
					</ul>
				</section>

				<section>
					<h2 className="mb-2 text-xl font-bold">{t("aufklarung.submissions.copyright")}</h2>
					<strong className="mb-2 block">
						Política de Direito Autoral para os itens publicados pela Revista:
					</strong>
					<ol className="mb-4 list-decimal space-y-2 pl-6 text-sm">
						<li>
							Esta revista é regida por uma licença da Creative Commons aplicada a revistas
							eletrônicas. Esta licença pode ser lida no link a seguir:{" "}
							<CustomLink href="https://creativecommons.org/licenses/by/4.0/">
								Creative Commons Attribution 4.0 International
							</CustomLink>{" "}
							(CC BY 4.0).
						</li>
						<li>
							Consonante a essa politica, a revista declara que os autores são os detentores do
							copyright de seus artigos sem restrição, e podem depositar o pós-print de seus
							artigos em qualquer repositório ou site.
						</li>
					</ol>
					<strong className="mb-2 block">
						Política de Direito de Uso dos Metadados para informações contidas nos itens do
						repositório:
					</strong>
					<ol className="list-decimal space-y-2 pl-6 text-sm">
						<li>
							Qualquer pessoa e/ou empresa pode acessar os metadados dos itens publicados
							gratuitamente e a qualquer tempo.
						</li>
						<li>
							Os metadados podem ser usados sem licença prévia em qualquer meio, mesmo
							comercialmente, desde que seja oferecido um link para o{" "}
							<strong>OAI Identifier</strong> ou para o artigo que ele descreve, sob os termos
							da licença CC BY aplicada à revista.
						</li>
					</ol>
					<p className="mt-4 text-sm">
						Os autores que têm seus trabalhos publicados concordam que com todas as declarações e
						normas da Revista e assumem inteira responsabilidade pelas informações prestadas e
						ideias veiculadas em seus artigos, em conformidade com a Política de Boas Práticas da
						Revista.
					</p>
				</section>
			</section>
		</>
	);
};

export const Route = createFileRoute("/submissions/")({
	component: Submissions,
});
