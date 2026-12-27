import { useTranslation } from "react-i18next";
import { FaSearch } from "react-icons/fa";
import CustomLink from "@/components/Link";
import { NavLink } from "@/components/ui/NavLink";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const dropdownItem =
	"px-1 py-1.5 text-brand-accent hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary";
const dropdownItemFirst = `${dropdownItem} rounded-tl-lg first-of-type:rounded-tl-lg`;
const dropdownItemLast = `${dropdownItem} rounded-bl-lg last-of-type:rounded-bl-lg`;

const Header = () => {
	const { t } = useTranslation();

	return (
		<header className="flex flex-col bg-[#dddddd80] font-semibold [font-stretch:110%] [font-variant:small-caps]">
			<div className="border-brand-accent flex justify-end border-b px-4 py-0.5 md:px-8">
				<CustomLink className="text-brand-accent hover:text-brand-secondary font-bold" href="/login">
					{t("aufklarung.nav.login")}
				</CustomLink>
			</div>
			<CustomLink className="mx-auto my-4 self-center" href="/">
				<img
					alt="Aufklärung - Revista de Filosofia"
					height={163}
					src="/images/logo.png"
					width={500}
				/>
			</CustomLink>
			<nav className="flex flex-wrap">
				<NavLink to="/">{t("aufklarung.nav.home")}</NavLink>
				<NavLink to="/issues/current">{t("aufklarung.nav.current")}</NavLink>
				<NavLink to="/issues">{t("aufklarung.nav.archives")}</NavLink>
				<NavLink to="/news">{t("aufklarung.nav.news")}</NavLink>
				<div className="group text-brand-accent hover:text-brand-secondary relative cursor-pointer px-4 py-2 text-xl md:text-2xl">
					<span>{t("aufklarung.nav.about")}</span>
					<ul className="bg-brand-popover absolute left-0 z-10 mt-2 hidden min-w-[190%] list-none rounded-lg shadow-lg group-hover:block">
						<li
							className={`${dropdownItemFirst} hover:border-brand-secondary hover:bg-brand-border hover:text-brand-secondary hover:border-l-3 hover:pl-1`}
						>
							<CustomLink className="block" href="/about">
								{t("aufklarung.about.title")}
							</CustomLink>
						</li>
						<li
							className={`${dropdownItem} hover:border-brand-secondary hover:bg-brand-border hover:text-brand-secondary hover:border-l-3 hover:pl-1`}
						>
							<CustomLink className="block" href="/editorial_team">
								{t("aufklarung.nav.editorialTeam")}
							</CustomLink>
						</li>
						<li
							className={`${dropdownItem} hover:border-brand-secondary hover:bg-brand-border hover:text-brand-secondary hover:border-l-3 hover:pl-1`}
						>
							<CustomLink className="block" href="/index_card">
								{t("aufklarung.nav.indexCard")}
							</CustomLink>
						</li>
						<li
							className={`${dropdownItem} hover:border-brand-secondary hover:bg-brand-border hover:text-brand-secondary hover:border-l-3 hover:pl-1`}
						>
							<CustomLink className="block" href="/contact">
								{t("aufklarung.nav.contact")}
							</CustomLink>
						</li>
						<li
							className={`${dropdownItem} hover:border-brand-secondary hover:bg-brand-border hover:text-brand-secondary hover:border-l-3 hover:pl-1`}
						>
							<CustomLink className="block" href="/submissions">
								{t("aufklarung.nav.submissions")}
							</CustomLink>
						</li>
						<li
							className={`${dropdownItemLast} hover:border-brand-secondary hover:bg-brand-border hover:text-brand-secondary hover:border-l-3 hover:pl-1`}
						>
							<CustomLink className="block" href="/privacy">
								{t("aufklarung.nav.privacy")}
							</CustomLink>
						</li>
					</ul>
				</div>
				<NavLink to="/info">{t("aufklarung.nav.info")}</NavLink>
				<ThemeToggle />
				<button
					className="text-brand-accent hover:border-brand-secondary hover:text-brand-secondary ml-auto flex w-full items-center justify-center px-4 py-2 font-bold hover:border-b-2 md:w-auto md:px-4 md:py-3 md:pb-[calc(1vh_-_2px)]"
					type="button"
				>
					<FaSearch className="mr-2" /> {t("actions.search")}
				</button>
			</nav>
		</header>
	);
};

export default Header;
