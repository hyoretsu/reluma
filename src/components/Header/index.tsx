import { FaSearch } from "react-icons/fa";

import CustomLink from "@/components/Link";

const Header = () => {
	return (
		<header className="flex flex-col bg-[#dddddd80] font-semibold text-[small-caps] [font-stretch:110%]">
			<div className="flex justify-end border-b-[#f70] px-4 py-0.5 md:px-8">
				<CustomLink href="/login" className="text-[#f70] font-bold hover:text-[#479]">
					Acesso
				</CustomLink>
			</div>
			<CustomLink href="/" className="mx-auto my-4 self-center">
				<img src="/images/logo.png" alt="Aufklärung - Revista de Filosofia" width={500} height={163} />
			</CustomLink>
			<nav className="flex flex-wrap">
				<CustomLink
					href="/"
					className="px-4 py-2 pb-[calc(1.5vh_-_3px)] text-xl text-[#f70] hover:border-b-2 hover:border-[#479] hover:text-[#479] md:text-2xl"
				>
					Início
				</CustomLink>
				<CustomLink
					href="/issues/current"
					className="px-4 py-2 pb-[calc(1.5vh_-_3px)] text-xl text-[#f70] hover:border-b-2 hover:border-[#479] hover:text-[#479] md:text-2xl"
				>
					Atual
				</CustomLink>
				<CustomLink
					href="/issues"
					className="px-4 py-2 pb-[calc(1.5vh_-_3px)] text-xl text-[#f70] hover:border-b-2 hover:border-[#479] hover:text-[#479] md:text-2xl"
				>
					Arquivos
				</CustomLink>
				<CustomLink
					href="/news"
					className="px-4 py-2 pb-[calc(1.5vh_-_3px)] text-xl text-[#f70] hover:border-b-2 hover:border-[#479] hover:text-[#479] md:text-2xl"
				>
					Notícias
				</CustomLink>
				<div className="group relative cursor-pointer px-4 py-2 text-xl text-[#f70] hover:text-[#479] md:text-2xl">
					<span>Sobre</span>
					<ul className="absolute left-0 z-10 mt-2 hidden min-w-[190%] list-none rounded-lg bg-white shadow-lg group-hover:block">
						<li className="rounded-tl-lg px-1 py-1.5 text-[#f70] first-of-type:rounded-tl-lg hover:border-l-3 hover:border-[#479] hover:bg-[#ddd] hover:pl-1 hover:text-[#479]">
							<CustomLink className="block" href="/about">
								Sobre a revista
							</CustomLink>
						</li>
						<li className="px-1 py-1.5 text-[#f70] hover:border-l-3 hover:border-[#479] hover:bg-[#ddd] hover:pl-1 hover:text-[#479]">
							<CustomLink className="block" href="/editorial_team">
								Equipe Editorial
							</CustomLink>
						</li>
						<li className="px-1 py-1.5 text-[#f70] hover:border-l-3 hover:border-[#479] hover:bg-[#ddd] hover:pl-1 hover:text-[#479]">
							<CustomLink className="block" href="/index_card">
								Ficha Catalográfica
							</CustomLink>
						</li>
						<li className="px-1 py-1.5 text-[#f70] hover:border-l-3 hover:border-[#479] hover:bg-[#ddd] hover:pl-1 hover:text-[#479]">
							<CustomLink className="block" href="/contact">
								Contato
							</CustomLink>
						</li>
						<li className="px-1 py-1.5 text-[#f70] hover:border-l-3 hover:border-[#479] hover:bg-[#ddd] hover:pl-1 hover:text-[#479]">
							<CustomLink className="block" href="/submissions">
								Submissões
							</CustomLink>
						</li>
						<li className="rounded-bl-lg px-1 py-1.5 text-[#f70] last-of-type:rounded-bl-lg hover:border-l-3 hover:border-[#479] hover:bg-[#ddd] hover:pl-1 hover:text-[#479]">
							<CustomLink className="block" href="/privacy">
								Declaração de Privacidade
							</CustomLink>
						</li>
					</ul>
				</div>
				<CustomLink
					href="/info"
					className="px-4 py-2 pb-[calc(1.5vh_-_3px)] text-xl text-[#f70] hover:border-b-2 hover:border-[#479] hover:text-[#479] md:text-2xl"
				>
					Informações
				</CustomLink>
				<button className="ml-auto flex w-full items-center justify-center px-4 py-2 font-bold text-[#f70] hover:border-b-2 hover:border-[#479] hover:text-[#479] md:w-auto md:px-4 md:py-3 md:pb-[calc(1vh_-_2px)]">
					<FaSearch className="mr-2" /> Buscar
				</button>
			</nav>
		</header>
	);
};

export default Header;
