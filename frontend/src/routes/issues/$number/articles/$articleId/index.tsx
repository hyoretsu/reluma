import { createFileRoute, notFound } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FaChevronLeft, FaRegFilePdf } from "react-icons/fa";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";
import { Button } from "@/components/ui/Button";
import { toast } from "@/lib/toast";

interface ArticleEntry {
	id: string;
	issueNumber: string;
	issueTitle: string;
	section: "editorial" | "articles";
	title: string;
	author: string;
	pages: string;
}

const catalog: Record<string, ArticleEntry> = {
	"19:1": {
		author: "Claudinei Aparecido de Freitas da Silva",
		id: "1",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.7-10",
		section: "editorial",
		title: "Apresentação",
	},
	"19:2": {
		author: "Luciano Donizetti da Silva",
		id: "2",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.11-24",
		section: "articles",
		title: "Revolução estética - a livre invenção de espaços de liberdade",
	},
	"19:3": {
		author: "Luiza Helena Hilgert",
		id: "3",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.25-38",
		section: "articles",
		title: "Filosofia e literatura: em torno de A Náusea",
	},
	"19:4": {
		author: "Marivania Cristina Bocca, Tiago Soares dos Santos",
		id: "4",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.39-50",
		section: "articles",
		title: "Les Mouches: liberdade situada e reflexividades em Jean-Paul Sartre",
	},
	"19:5": {
		author: "Renato Santos",
		id: "5",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.51-64",
		section: "articles",
		title: "A experiência do non-sens em Roquentin: A Náusea sob as lentes da psicanálise",
	},
	"19:6": {
		author: "Lucas Rodrigues da Fonseca Lopes",
		id: "6",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.65-76",
		section: "articles",
		title: "O caráter nadificador da consciência imaginante",
	},
	"19:7": {
		author: "Daniela Ribeiro Schneider",
		id: "7",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.77-92",
		section: "articles",
		title: "A Fenomenologia de Heidegger e Sartre em suas diferenças",
	},
	"19:8": {
		author: "Cristiane Picinini",
		id: "8",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.93-102",
		section: "articles",
		title: "Literatura e Humanismo: Fenômenos éticos no confronto entre Sartre e Dostoiévski",
	},
	"19:9": {
		author: "Camila Pacheco Gomes",
		id: "9",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.103-114",
		section: "articles",
		title: "O fenômeno da angústia: interfaces entre Graciliano Ramos e Sartre",
	},
	"19:10": {
		author: "Georges Daniel Janja Bloc Boris, Daniel Marcio Pereira Melo",
		id: "10",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.115-126",
		section: "articles",
		title: "A estética do movimento: uma leitura sartriana da psicoterapia a partir da arte de Alberto Giacometti",
	},
	"19:11": {
		author: "Gerardo Miguel Nieves-Loja",
		id: "11",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.127-136",
		section: "articles",
		title: "El existencialismo de Sartre, orígenes y contextos: una lectura a partir de Hannah Arendt",
	},
	"19:12": {
		author: "Claudinei Aparecido de Freitas da Silva",
		id: "12",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.137-150",
		section: "articles",
		title: "Aportes clínicos sartrianos III: método progressivo-regressivo",
	},
	"19:13": {
		author: "Libanio Cardoso",
		id: "13",
		issueNumber: "19",
		issueTitle: "v. 7 n. Especial (2020): Dossiê Sartre",
		pages: "p.153-168",
		section: "articles",
		title: "O tempo em Heidegger e Thomas Mann",
	},
};

const ArticlePage = () => {
	const { t } = useTranslation();
	const { articleId, number } = Route.useParams();
	const article = catalog[`${number}:${articleId}`];
	document.title = article.title;

	return (
		<>
			<LocationInfo>{article.title}</LocationInfo>
			<article className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
				<CustomLink
					className="text-brand-accent hover:text-brand-secondary inline-flex items-center text-sm font-semibold"
					href={`/issues/${article.issueNumber}`}
				>
					<FaChevronLeft className="mr-1" />
					{t("aufklarung.article.backToIssue")}
				</CustomLink>

				<header className="border-brand-border space-y-2 border-b pb-4">
					<span className="text-brand-muted-foreground text-xs font-semibold uppercase">
						{t(`issue.${article.section}`)}
					</span>
					<h1 className="text-brand-accent text-2xl font-bold [font-variant:small-caps]">
						{article.title}
					</h1>
					<p className="text-sm font-medium">{article.author}</p>
					<div className="text-brand-muted-foreground flex flex-wrap gap-4 text-xs">
						<span>
							<strong>{t("aufklarung.article.issueLabel")}:</strong> {article.issueTitle}
						</span>
						<span>
							<strong>{t("aufklarung.article.pages")}:</strong> {article.pages}
						</span>
					</div>
				</header>

				<div className="flex flex-wrap gap-3">
					<Button onClick={() => toast.info(t("aufklarung.article.pdfUnavailable"))} type="button">
						<FaRegFilePdf className="mr-2" />
						{t("aufklarung.article.downloadPdf")}
					</Button>
				</div>
			</article>
		</>
	);
};

export const Route = createFileRoute("/issues/$number/articles/$articleId/")({
	component: ArticlePage,
	loader: ({ params }) => {
		const key = `${params.number}:${params.articleId}`;
		if (!Object.hasOwn(catalog, key)) throw notFound();
	},
});
