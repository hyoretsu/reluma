import { useTranslation } from "react-i18next";
import { FaRegFilePdf } from "react-icons/fa";
import CustomLink from "@/components/Link";
import { ArticleCard } from "./ArticleCard";

const articles = [
	{
		author: "Claudinei Aparecido de Freitas da Silva",
		href: "/issues/19/articles/1",
		pages: "p.7-10",
		title: "Apresentação",
	},
	{
		author: "Luciano Donizetti da Silva",
		href: "/issues/19/articles/2",
		pages: "p.11-24",
		title: "Revolução estética - a livre invenção de espaços de liberdade",
	},
	{
		author: "Luiza Helena Hilgert",
		href: "/issues/19/articles/3",
		pages: "p.25-38",
		title: "Filosofia e literatura: em torno de A Náusea",
	},
	{
		author: "Marivania Cristina Bocca, Tiago Soares dos Santos",
		href: "/issues/19/articles/4",
		pages: "p.39-50",
		title: "Les Mouches: liberdade situada e reflexividades em Jean-Paul Sartre",
	},
	{
		author: "Renato Santos",
		href: "/issues/19/articles/5",
		pages: "p.51-64",
		title: "A experiência do non-sens em Roquentin: A Náusea sob as lentes da psicanálise",
	},
	{
		author: "Lucas Rodrigues da Fonseca Lopes",
		href: "/issues/19/articles/6",
		pages: "p.65-76",
		title: "O caráter nadificador da consciência imaginante",
	},
	{
		author: "Daniela Ribeiro Schneider",
		href: "/issues/19/articles/7",
		pages: "p.77-92",
		title: "A Fenomenologia de Heidegger e Sartre em suas diferenças",
	},
	{
		author: "Cristiane Picinini",
		href: "/issues/19/articles/8",
		pages: "p.93-102",
		title: "Literatura e Humanismo: Fenômenos éticos no confronto entre Sartre e Dostoiévski",
	},
	{
		author: "Camila Pacheco Gomes",
		href: "/issues/19/articles/9",
		pages: "p.103-114",
		title: "O fenômeno da angústia: interfaces entre Graciliano Ramos e Sartre",
	},
	{
		author: "Georges Daniel Janja Bloc Boris, Daniel Marcio Pereira Melo",
		href: "/issues/19/articles/10",
		pages: "p.115-126",
		title: "A estética do movimento: uma leitura sartriana da psicoterapia a partir da arte de Alberto Giacometti",
	},
	{
		author: "Gerardo Miguel Nieves-Loja",
		href: "/issues/19/articles/11",
		pages: "p.127-136",
		title: "El existencialismo de Sartre, orígenes y contextos: una lectura a partir de Hannah Arendt",
	},
	{
		author: "Claudinei Aparecido de Freitas da Silva",
		href: "/issues/19/articles/12",
		pages: "p.137-150",
		title: "Aportes clínicos sartrianos III: método progressivo-regressivo",
	},
	{
		author: "Libanio Cardoso",
		href: "/issues/19/articles/13",
		pages: "p.153-168",
		title: "O tempo em Heidegger e Thomas Mann",
	},
];

const Issue = () => {
	const { t } = useTranslation();

	return (
		<article className="mx-4 my-4 md:mx-8 md:my-8">
			<span className="mb-4 ml-4 block text-sm font-bold md:mb-4 md:ml-8">
				v. 7 n. Especial (2020): Dossiê Sartre
			</span>

			<div className="border-brand-border mb-6 flex flex-col items-center border-b px-2 md:px-8">
				<img
					alt="Capa da edição"
					className="max-h-[85vh] max-w-full"
					src="/images/tmp/cover-19.png"
				/>
				<span className="mb-4">Dossiê Sartre</span>
				<span>
					<strong>Publicado: </strong> 2020-02-19
				</span>
			</div>

			<strong className="text-brand-foreground my-4 ml-4 block text-[1.4em] font-semibold [font-variant:small-caps] md:my-4 md:ml-8">
				{t("issue.editorial")}
			</strong>
			<section className="border-brand-border first-of:border-b-0 mb-4 border-b px-2 pb-3 md:px-8 md:pb-6">
				<p className="text-[1.4em] font-semibold [font-variant:small-caps]">
					<CustomLink
						className="text-brand-accent hover:text-brand-secondary"
						href="/issues/19/articles/1"
					>
						{articles[0].title}
					</CustomLink>
				</p>
				<div className="mt-1 mb-6 flex justify-between text-sm">
					<p>{articles[0].author}</p>
					<span className="text-brand-foreground">{articles[0].pages}</span>
				</div>
				<button
					className="bg-brand-secondary hover:bg-brand-accent mr-auto mb-2 rounded-md px-4 py-2 text-white md:mr-auto md:mb-0 md:ml-auto md:px-4 md:py-4"
					type="button"
				>
					<FaRegFilePdf className="mr-1" /> {t("issue.pdf")}
				</button>
			</section>

			<strong className="text-brand-foreground my-4 ml-4 block text-[1.4em] font-semibold [font-variant:small-caps] md:my-4 md:ml-8">
				{t("issue.articles")}
			</strong>
			{articles.slice(1).map((article, idx) => (
				<ArticleCard key={idx} {...article} />
			))}
		</article>
	);
};

export default Issue;
