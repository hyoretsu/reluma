import { Button } from "@/components/ui/Button";

import CustomLink from "@/components/Link";

const Sidebar = () => {
	return (
		<aside className="mx-4 my-8 flex flex-col md:mx-6">
			<strong className="mb-8 text-brand-foreground">Navegar</strong>
			<CustomLink href="/submissions">
				<Button>Enviar Submissão</Button>
			</CustomLink>
		</aside>
	);
};

export default Sidebar;
