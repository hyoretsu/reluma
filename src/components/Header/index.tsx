import { FaSearch } from "react-icons/fa";

import CustomLink from "@/components/Link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const headerLink = "text-xl text-brand-accent hover:border-b-2 hover:border-brand-secondary hover:text-brand-secondary md:text-2xl";
const headerLinkActive = `${headerLink} border-b-2 border-brand-secondary text-brand-secondary`;
const dropdownItem =
	"px-1 py-1.5 text-brand-accent hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary";
const dropdownItemFirst = `${dropdownItem} rounded-tl-lg first-of-type:rounded-tl-lg`;
const dropdownItemLast = `${dropdownItem} rounded-bl-lg last-of-type:rounded-bl-lg`;

const Header = () => {
	return (
		<header className="flex flex-col bg-[#dddddd80] font-semibold text-[small-caps] [font-stretch:110%]">
			<div className="flex justify-end border-b-brand-accent px-4 py-0.5 md:px-8">
				<CustomLink href="/login" className="text-brand-accent font-bold hover:text-brand-secondary">
					Acesso
				</CustomLink>
			</div>
			<CustomLink href="/" className="mx-auto my-4 self-center">
				<img src="/images/logo.png" alt="Aufklärung - Revista de Filosofia" width={500} height={163} />
			</CustomLink>
			<nav className="flex flex-wrap">
				<CustomLink
					href="/"
					className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}
				>
					Início
				</CustomLink>
				<CustomLink
					href="/issues/current"
					className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}
				>
					Atual
				</CustomLink>
				<CustomLink
					href="/issues"
					className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}
				>
					Arquivos
				</CustomLink>
				<CustomLink
					href="/news"
					className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}
				>
					Notícias
				</CustomLink>
				<div className="group relative cursor-pointer px-4 py-2 text-brand-accent hover:text-brand-secondary md:text-2xl">
					<span>Sobre</span>
					<ul className="absolute left-0 z-10 mt-2 hidden min-w-[190%] list-none rounded-lg bg-white shadow-lg group-hover:block">
						<li className={`${dropdownItemFirst} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/about">
								Sobre a revista
							</CustomLink>
						</li>
						<li className={`${dropdownItem} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/editorial_team">
								Equipe Editorial
							</CustomLink>
						</li>
						<li className={`${dropdownItem} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/index_card">
								Ficha Catalográfica
							</CustomLink>
						</li>
						<li className={`${dropdownItem} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/contact">
								Contato
							</CustomLink>
						</li>
						<li className={`${dropdownItem} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/submissions">
								Submissões
							</CustomLink>
						</li>
						<li className={`${dropdownItemLast} hover:border-l-3 hover:border-brand-secondary hover:bg-brand-border hover:pl-1 hover:text-brand-secondary`}>
							<CustomLink className="block" href="/privacy">
								Declaração de Privacidade
							</CustomLink>
						</li>
					</ul>
				</div>
				<CustomLink
					href="/info"
					className={`px-4 py-2 pb-[calc(1.5vh_-_3px)] ${headerLink}`}
				>
					Informações
				</CustomLink>
				<ThemeToggle />
				<button className="ml-auto flex w-full items-center justify-center px-4 py-2 font-bold text-brand-accent hover:border-b-2 hover:border-brand-secondary hover:text-brand-secondary md:w-auto md:px-4 md:py-3 md:pb-[calc(1vh_-_2px)]">
					<FaSearch className="mr-2" /> Buscar
				</button>
			</nav>
		</header>
	);
};

export default Header;
