import { useTranslation } from "react-i18next";
import CustomLink from "@/components/Link";

interface FooterIcon {
	id: number;
	url: string;
	title: string;
	img: string;
	name: string;
}

const Icons: FooterIcon[] = [
	{
		id: 1,
		img: "/images/footer/ebsco.png",
		name: "EBSCO Information Services",
		title: "EBSCO Information Services",
		url: "https://www.ebsco.com/",
	},
	{
		id: 2,
		img: "/images/footer/wos.png",
		name: "Web of Science",
		title: "Web of Science",
		url: "http://www.wokinfo.com/",
	},
	{
		id: 3,
		img: "/images/footer/pindex.png",
		name: "The Philosopher's Index",
		title: "Philosopher's Index",
		url: "https://www.ebscohost.com/titleLists/pft-coverage.htm",
	},
	{
		id: 4,
		img: "/images/footer/capes.png",
		name: "Portal de Periódicos CAPES/MEC",
		title: "Periódicos CAPES",
		url: "https://www.periodicos.capes.gov.br/",
	},
	{
		id: 5,
		img: "/images/footer/ufpb.png",
		name: "Portal de Periódicos Científicos da UFPB",
		title: "Portal de Periódicos Científicos da UFPB",
		url: "https://periodicos.ufpb.br/ojs2/index.php",
	},
	{
		id: 6,
		img: "/images/footer/cariniana.png",
		name: "Rede Cariniana",
		title: "Rede Cariniana - Instituto Brasileiro de Informação em Ciência e Tecnologia",
		url: "http://cariniana.ibict.br/",
	},
	{
		id: 7,
		img: "/images/footer/doaj.png",
		name: "DOAJ",
		title: "Directory of Open Access Journals",
		url: "https://doaj.org/",
	},
	{
		id: 8,
		img: "/images/footer/diadorim.png",
		name: "DIADORIM",
		title: "Diretório de políticas editoriais das revistas científicas brasileiras",
		url: "https://diadorim.ibict.br/",
	},
	{
		id: 9,
		img: "/images/footer/oasis.png",
		name: "oasisbr",
		title: "Portal brasileiro de publicações científicas em acesso aberto",
		url: "http://oasisbr.ibict.br/vufind/",
	},
	{
		id: 10,
		img: "/images/footer/abec.png",
		name: "ABEC Brasil",
		title: "Associação Brasileira de Editores Científicos",
		url: "https://www.abecbrasil.org.br/novo/",
	},
	{
		id: 11,
		img: "/images/footer/anpof.png",
		name: "ANPOF",
		title: "Associação Nacional de Pós-Graduação em Filosofia",
		url: "http://www.anpof.org/portal/",
	},
	{
		id: 12,
		img: "/images/footer/sherpa.png",
		name: "SHERPA/RoMEO",
		title: "Publisher copyright policies & self-archiving",
		url: "http://www.sherpa.ac.uk/romeo/index.php",
	},
	{
		id: 13,
		img: "/images/footer/clockss.png",
		name: "CLOCKSS",
		title: "Controlled LOCKSS",
		url: "https://clockss.org/",
	},
	{
		id: 14,
		img: "/images/footer/oai.png",
		name: "Open Archives Initiative",
		title: "OAI-PMH Registered Data Providers",
		url: "http://www.openarchives.org/Register/BrowseSites",
	},
	{
		id: 15,
		img: "/images/footer/latindex.png",
		name: "CatáImages Latindex",
		title: "CatáImages Latindex",
		url: "https://www.latindex.org/latindex/inicio",
	},
	{
		id: 16,
		img: "/images/footer/clase.png",
		name: "CLASE",
		title: "Citas Latinoamericanas en Ciencias Sociales y Humanidades",
		url: "http://clase.unam.mx/",
	},
	{
		id: 17,
		img: "/images/footer/biblat.png",
		name: "Biblat",
		title: "Bibliografia Latinoamericana en revistas de investigación científica y social",
		url: "https://biblat.unam.mx/",
	},
	{
		id: 18,
		img: "/images/footer/dialnet.png",
		name: "Dialnet",
		title: "Fundación Dialnet - Universidad de la Rioja",
		url: "http://dialnet.unirioja.es/",
	},
	{
		id: 19,
		img: "/images/footer/erihplus.png",
		name: "ERIH PLUS",
		title: "European Reference Index for the Humanities and Social Sciences",
		url: "https://dbh.nsd.uib.no/publiseringskanaler/erihplus/index",
	},
	{
		id: 20,
		img: "/images/footer/livre.png",
		name: "LivRe",
		title: "Periódicos de livre acesso",
		url: "http://www.cnen.gov.br/centro-de-informacoes-nucleares/livre",
	},
	{
		id: 21,
		img: "/images/footer/osd.png",
		name: "Open Science Directory",
		title: "Open Science Directory",
		url: "http://www.opensciencedirectory.net/",
	},
	{
		id: 22,
		img: "/images/footer/redib.png",
		name: "REDIB",
		title: "Red Iberoamericana de Innovación y Conocimiento Científico",
		url: "https://www.redib.org/",
	},
	{
		id: 23,
		img: "/images/footer/sumarios.png",
		name: "Sumários.org",
		title: "Sumários de Revistas Brasileiras",
		url: "http://www.sumarios.org/",
	},
	{
		id: 24,
		img: "/images/footer/scholar.png",
		name: "Google Scholar",
		title: "Google Scholar",
		url: "https://scholar.google.com.br/citations?user=rzLghK8AAAAJ",
	},
	{
		id: 25,
		img: "/images/footer/oaji.png",
		name: "OAJI.net",
		title: "Open Academic Journal Index",
		url: "http://oaji.net/journal-detail.html?number=1381",
	},
	{
		id: 26,
		img: "/images/footer/base.png",
		name: "Bielefeld Academic Search Engine",
		title: "Bielefeld Academic Search Engine",
		url: "https://base-search.net/Search/Results?lookfor=etd",
	},
	{
		id: 27,
		img: "/images/footer/jisc.png",
		name: "Jisc",
		title: "Jisc Library Hub Discover",
		url: "https://discover.libraryhub.jisc.ac.uk/",
	},
	{
		id: 28,
		img: "/images/footer/rebiun.png",
		name: "CatáImages REBIUN",
		title: "Red de Biblioteca Universitarias Españolas",
		url: "https://rebiun.baratz.es/rebiun/",
	},
	{
		id: 29,
		img: "/images/footer/cnen.png",
		name: "CNEN",
		title: "Centro de Informações Nucleares",
		url: "http://www.cnen.gov.br/centro-de-informacoes-nucleares",
	},
	{
		id: 30,
		img: "/images/footer/utep.png",
		name: "UTEP",
		title: "The University of Texas at El Paso Library",
		url: "http://lib.utep.edu/search/tAufforderung+zum+Tanze./taufforderung+zum+tanze/-3,-1,0,B/browse",
	},
	{
		id: 31,
		img: "/images/footer/uottawa.png",
		name: "uOttawa",
		title: "University of Ottawa",
		url: "https://biblio.uottawa.ca/",
	},
	{
		id: 32,
		img: "/images/footer/worldcat.png",
		name: "WorldCat",
		title: "WorldCat",
		url: "https://www.worldcat.org/",
	},
	{
		id: 33,
		img: "/images/footer/wws.png",
		name: "WorldWideScience",
		title: "WorldWideScience",
		url: "https://worldwidescience.org/",
	},
	{
		id: 34,
		img: "/images/footer/crossref.png",
		name: "Crossref",
		title: "Crossref",
		url: "https://www.crossref.org/",
	},
];

const Footer = () => {
	const { t } = useTranslation();

	return (
		<footer className="bg-brand-border flex flex-col items-center px-4 text-sm md:px-8">
			<strong className="my-2">{t("aufklarung.footer.registrations")}</strong>
			<div className="flex max-w-[83%] flex-wrap justify-center">
				{Icons.map(site => (
					<CustomLink className="mx-1" href={site.url} key={site.id} title={site.title}>
						<img alt={site.name} className="h-[7vh] min-h-[50px]" src={site.img} />
					</CustomLink>
				))}
			</div>
			<p className="my-2">
				{t("aufklarung.footer.copyright")}{" "}
				<CustomLink href="mailto:revistaaufklarung@hotmail.com">
					{t("aufklarung.footer.email")}
				</CustomLink>{" "}
				| {t("aufklarung.footer.location")} |{" "}
				<CustomLink href={t("aufklarung.footer.licenseUrl")}>
					{t("aufklarung.footer.license")}
				</CustomLink>
			</p>
		</footer>
	);
};

export default Footer;
