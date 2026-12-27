import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import LocationInfo from "@/components/LocationInfo";

const BlindReview = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.submissions.blindReview");

	return (
		<>
			<LocationInfo>{t("aufklarung.submissions.blindReview")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
				<h2 className="text-xl font-bold mb-4">{t("aufklarung.submissions.blindReview")}</h2>
				<p className="mb-4 text-sm">{t("aufklarung.submissions.blindReviewText")}</p>
				<ol className="list-decimal pl-6 space-y-4 text-sm">
					<li>
						<p className="mb-2">
							Os autores do documento excluíram do texto nomes, substituindo com "Autor" e o ano em
							referências e notas de rodapé, em vez de nomes de autores, título do artigo, etc.
						</p>
					</li>
					<li>
						<p className="mb-2">
							Em documentos do Microsoft Office, a identificação do autor deve ser removida das
							propriedades do documento (no menu Arquivo &gt; Propriedades), iniciando em Arquivo, no
							menu principal, e clicando na sequência: Arquivo &gt; Salvar como... &gt; Ferramentas (ou
							Opções no Mac) &gt; Opções de segurança... &gt; Remover informações pessoais do arquivo ao
							salvar &gt; OK &gt; Salvar.
						</p>
					</li>
				</ol>
			</section>
		</>
	);
};

export const Route = createFileRoute("/submissions/blind_review/")({
	component: BlindReview,
});
