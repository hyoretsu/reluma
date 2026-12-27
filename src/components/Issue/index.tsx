import { FaRegFilePdf } from "react-icons/fa";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";

const articles = [
	{
		title: "Apresentação",
		author: "Claudinei Aparecido de Freitas da Silva",
		pages: "p.7-10",
		href: "/issues/19/articles/1",
	},
	{
		title: "Revolução estética - a livre invenção de espaços de liberdade",
		author: "Luciano Donizetti da Silva",
		pages: "p.11-24",
		href: "/issues/19/articles/2",
	},
	{
		title: "Filosofia e literatura: em torno de A Náusea",
		author: "Luiza Helena Hilgert",
		pages: "p.25-38",
		href: "/issues/19/articles/3",
	},
	{
		title: "Les Mouches: liberdade situada e reflexividades em Jean-Paul Sartre",
		author: "Marivania Cristina Bocca, Tiago Soares dos Santos",
		pages: "p.39-50",
		href: "/issues/19/articles/4",
	},
	{
		title: "A experiência do non-sens em Roquentin: A Náusea sob as lentes da psicanálise",
		author: "Renato Santos",
		pages: "p.51-64",
		href: "/issues/19/articles/5",
	},
	{
		title: "O caráter nadificador da consciência imaginante",
		author: "Lucas Rodrigues da Fonseca Lopes",
		pages: "p.65-76",
		href: "/issues/19/articles/6",
	},
	{
		title: "A Fenomenologia de Heidegger e Sartre em suas diferenças",
		author: "Daniela Ribeiro Schneider",
		pages: "p.77-92",
		href: "/issues/19/articles/7",
	},
	{
		title: "Literatura e Humanismo: Fenômenos éticos no confronto entre Sartre e Dostoiévski",
		author: "Cristiane Picinini",
		pages: "p.93-102",
		href: "/issues/19/articles/8",
	},
	{
		title: "O fenômeno da angústia: interfaces entre Graciliano Ramos e Sartre",
		author: "Camila Pacheco Gomes",
		pages: "p.103-114",
		href: "/issues/19/articles/9",
	},
	{
		title: "A estética do movimento: uma leitura sartriana da psicoterapia a partir da arte de Alberto Giacometti",
		author: "Georges Daniel Janja Bloc Boris, Daniel Marcio Pereira Melo",
		pages: "p.115-126",
		href: "/issues/19/articles/10",
	},
	{
		title: "El existencialismo de Sartre, orígenes y contextos: una lectura a partir de Hannah Arendt",
		author: "Gerardo Miguel Nieves-Loja",
		pages: "p.127-136",
		href: "/issues/19/articles/11",
	},
	{
		title: "Aportes clínicos sartrianos III: método progressivo-regressivo",
		author: "Claudinei Aparecido de Freitas da Silva",
		pages: "p.137-150",
		href: "/issues/19/articles/12",
	},
	{
		title: "O tempo em Heidegger e Thomas Mann",
		author: "Libanio Cardoso",
		pages: "p.153-168",
		href: "/issues/19/articles/13",
	},
];

const Issue = () => {
	const { t } = useTranslation();

	return (
		<article className="my-4 mx-4 md:my-8 md:mx-8">
			<span className="block text-sm font-bold mb-4 md:mb-4 ml-4 md:ml-8">
				v. 7 n. Especial (2020): Dossiê Sartre
			</span>

			<div className="flex flex-col items-center px-2 md:px-8 border-b border-brand-border mb-6">
				<img src="/images/tmp/cover-19.png" alt="Capa da edição" className="max-h-[85vh] max-w-full" />
				<span className="mb-4">Dossiê Sartre</span>
				<span>
					<strong>{t("issue.published")}:</strong> 2020-02-19
				</span>
			</div>

			<strong className="block text-[1.4em] font-semibold [font-variant:small-caps] text-brand-foreground my-4 md:my-4 ml-4 md:ml-8">
				{t("issue.editorial")}
			</strong>
			<section className="border-b border-brand-border px-2 md:px-8 pb-3 md:pb-6 mb-4 first-of:border-b-0">
				<p className="text-[1.4em] font-semibold [font-variant:small-caps]">
					<CustomLink href="/issues/19/articles/1" className="text-brand-accent hover:text-brand-secondary">
						Apresentação
					</CustomLink>
				</p>
				<div className="flex justify-between text-sm mt-1 mb-6">
					<p>{articles[0].author}</p>
					<span className="text-brand-foreground">{articles[0].pages}</span>
				</div>
				<button type="button" className="text-white bg-brand-secondary px-4 py-2 md:px-4 md:py-4 rounded-md mr-auto md:mr-auto hover:bg-brand-accent mb-2 md:mb-0 md:ml-auto">
					<FaRegFilePdf className="mr-1" /> {t("issue.pdf")}
				</button>
			</section>

			<strong className="block text-[1.4em] font-semibold [font-variant:small-caps] text-brand-foreground my-4 md:my-4 ml-4 md:ml-8">
				{t("issue.articles")}
			</strong>
			{articles.slice(1).map((article, idx) => (
				<section key={idx} className="border-b border-brand-border px-2 md:px-8 pb-3 md:pb-6 mb-4">
					<p className="text-[1.4em] font-semibold [font-variant:small-caps]">
						<CustomLink href={article.href} className="text-brand-accent hover:text-brand-secondary">
							{article.title}
						</CustomLink>
					</p>
					<div className="flex justify-between text-sm mt-1 mb-6">
						<p>{article.author}</p>
						<span className="text-brand-foreground">{article.pages}</span>
					</div>
					<button type="button" className="text-white bg-brand-secondary px-4 py-2 md:px-4 md:py-4 rounded-md mr-auto md:mr-auto hover:bg-brand-accent mb-2 md:mb-0 md:ml-auto">
						<FaRegFilePdf className="mr-1" /> {t("issue.pdf")}
					</button>
				</section>
			))}
		</article>
	);
};

export default Issue;
