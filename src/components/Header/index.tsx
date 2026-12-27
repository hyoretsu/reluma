import { FaSearch } from "react-icons/fa";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const headerLink = "text-xl text-brand-accent hover:border-b-2 hover:border-brand-secondary hover:text-brand-secondary md:text-2xl";
const dropdownItem =
	"px-1 py-1.5 text-brand-accent hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary";
const dropdownItemFirst = `${dropdownItem} rounded-tl-lg first-of-type:rounded-tl-lg`;
const dropdownItemLast = `${dropdownItem} rounded-bl-lg last-of-type:rounded-bl-lg`;

const Header = () => {
	const { t } = useTranslation();

	return (
		<header className="flex flex-col bg-[#dddddd80] font-semibold text-[small-caps] [font-stretch:110%]">
			<div className="flex justify-end border-b-brand-accent px-4 py-0.5 md:px-8">
				<CustomLink href="/login" className="text-brand-accent font-bold hover:text-brand-secondary">
					{t("aufklarung.nav.login")}
				</CustomLink>
			</div>
			<CustomLink href="/" className="mx-auto my-4 self-center">
				<img src="/images/logo.png" alt="Aufklärung - Revista de Filosofia" width={500} height={163} />
			</CustomLink>
			<nav className="flex flex-wrap">
				<CustomLink href="/" className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}>
					{t("aufklarung.nav.home")}
				</CustomLink>
				<CustomLink href="/issues/current" className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}>
					{t("aufklarung.nav.current")}
				</CustomLink>
				<CustomLink href="/issues" className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}>
					{t("aufklarung.nav.archives")}
				</CustomLink>
				<CustomLink href="/news" className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}>
					{t("aufklarung.nav.news")}
				</CustomLink>
				<div className="group relative cursor-pointer px-4 py-2 text-brand-accent hover:text-brand-secondary md:text-2xl">
					<span>{t("aufklarung.nav.about")}</span>
					<ul className="absolute left-0 z-10 mt-2 hidden min-w-[190%] list-none rounded-lg bg-white shadow-lg group-hover:block">
						<li className={`${dropdownItemFirst} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/about">
								{t("aufklarung.about.title")}
							</CustomLink>
						</li>
						<li className={`${dropdownItem} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/editorial_team">
								{t("aufklarung.nav.editorialTeam")}
							</CustomLink>
						</li>
						<li className={`${dropdownItem} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/index_card">
								{t("aufklarung.nav.indexCard")}
							</CustomLink>
						</li>
						<li className={`${dropdownItem} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/contact">
								{t("aufklarung.nav.contact")}
							</CustomLink>
						</li>
						<li className={`${dropdownItem} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/submissions">
								{t("aufklarung.nav.submissions")}
							</CustomLink>
						</li>
						<li className={`${dropdownItemLast} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/privacy">
								{t("aufklarung.nav.privacy")}
							</CustomLink>
						</li>
					</ul>
				</div>
				<CustomLink
					href="/info"
					className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}
				>
					{t("aufklarung.nav.info")}
				</CustomLink>
				<ThemeToggle />
				<button className="ml-auto flex w-full items-center justify-center px-4 py-2 font-bold text-brand-accent hover:border-b-2 hover:border-brand-secondary hover:text-brand-secondary md:w-auto md:px-4 md:py-3 md:pb-[calc(1vh_-_2px)]">
					<FaSearch className="mr-2" /> {t("actions.search")}
				</button>
			</nav>
		</header>
	);
};

export default Header;
