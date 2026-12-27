import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const EditorialTeam = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.editorialTeam.title");

	const members = [
		{
			role: "Editor",
			people: [
				{ name: "Prof. Dr. Betto Leite da Silva", email: "blsic@hotmail.com", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
			],
		},
		{
			role: "Editores Associados",
			people: [
				{ name: "Prof. Dr. Anderson D'Arc Ferreira", email: "andersondarc@uai.com.br", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
				{ name: "Prof. Dr. Jorge Adriano Lubenow", email: "jlubenow@hotmail.com", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
				{ name: "Prof. Dr. Robson Costa Cordeiro", email: "robsonccordeiro@bol.com.br", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
			],
		},
		{
			role: "Editor de Design Gráfico e Editoração Eletrônica",
			people: [
				{ name: "Aran Leite de Gusmão", email: "hyoretsu@gmail.com", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
			],
		},
		{
			role: "Conselho Editorial",
			people: [
				{ name: "Prof. Dr. Anderson D'Arc Ferreira", email: "andersondarc@uai.com.br", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
				{ name: "Profa. Dra. Angela Michelis", email: "angmich@tin.it", institution: "University of Turin, UNITO, Italy" },
				{ name: "Prof. Dr. Apostu Iulian", email: "iulianapostu76@gmail.com", institution: "University of Bucharest, UniBuc, Romania" },
				{ name: "Prof. Dr. Antonio Campillo Meseguer", email: "campillo@um.es", institution: "Universidad de Murcia, Spain" },
				{ name: "Prof. Dr. Betto Leite da Silva", email: "blsic@hotmail.com", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
				{ name: "Profa. Dra. Candida Jaci de Sousa Melo", email: "candida.jaci@gmail.com", institution: "Université du Quebec à Montréal/UFPB, Canada" },
				{ name: "Prof. Dr. Carlos Emilio Garcia Duque", institution: "Universidad de Caldas, Colombia" },
				{ name: "Prof. Dr. Jorge Adriano Lubenow", email: "jlubenow@hotmail.com", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
				{ name: "Prof. Dr. Delamar José Volpato Dutra", email: "djvdutra@yahoo.com.br", institution: "Universidade Federal de Santa Catarina, UFSC, Brazil" },
				{ name: "Prof. Dr. Ernildo J. Stein", institution: "Pontifícia Universidade Católica do Rio Grande do Sul, PUCRS, Brazil" },
				{ name: "Prof. Dr. Esi Marius Costel", email: "mariusesi@yahoo.com", institution: "Stefan cel Mare University of Suceava, USV, Romania" },
				{ name: "Prof. Dr. Gianluca Garelli", email: "gianluca.garelli@unifi.it", institution: "Università degli Studi di Firenze, UniFI, Italy" },
				{ name: "Prof. Dr. Giovanni da Silva Queiroz", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
				{ name: "Prof. Dr. Hauke Brunkhorst", email: "brunkhorst@uni-flensburg.de", institution: "Europa-Universität Flensburg, EUF, Germany" },
				{ name: "Prof. Dr. Helder Buenos Aires de Carvalho", email: "signus@ufpi.edu.br", institution: "Universidade Federal do Piauí, UFPI, Brazil" },
				{ name: "Prof. Dr. Jelson Roberto de Oliveira", email: "jelson.oliveira@pucpr.br", institution: "Pontifícia Universidade Católica do Paraná, PUCPR, Brazil" },
				{ name: "Prof. Dr. José G. Trindade Santos", email: "jtrin41@gmail.com", institution: "Universidade Federal da Paraíba, UFPB, Brazil" },
				{ name: "Prof. Dr. José Pinheiro Pertille", email: "jper@ufrgs.br", institution: "Universidade Federal do Rio Grande do Sul, UFRGS, Brazil" },
				{ name: "Prof. Dr. Luis Bernardo Leite Araújo", email: "lblaraujo@gmail.com", institution: "Universidade Estadual do Rio de Janeiro, UERJ, Brazil" },
				{ name: "Prof. Dr. Luiz Felipe N. A. S. Sahd", institution: "Universidade Federal do Ceará, UFC, Brazil" },
				{ name: "Prof. Dr. Luiz Paulo Rouanet", email: "luizrouanet@terra.com.br", institution: "Universidade Federal de São João del-Rei, UFSJ, Brazil" },
				{ name: "Prof. Dr. Marcelo Silva Carvalho", email: "carvalho.marcelo@uol.com.br", institution: "Universidade Federal de São Paulo, Unifesp, Brazil" },
				{ name: "Prof. Dr. Massimo Mori", email: "massimo.mori@unito.it", institution: "Università di Torino, UNITO, Italy" },
				{ name: "Profa. Dra. María Antonia González Valerio", email: "gonzalezvalerio@gmail.com", institution: "Universidad Nacional Autónoma de México, UNAM, Mexico" },
				{ name: "Profa. Dra. Maria das Graças de Souza", institution: "Universidade de São Paulo, USP, Brazil" },
				{ name: "Prof. Dr. Nythamar F. de Oliveira", email: "nythamar.oliveira@pucrs.br", institution: "Pontifícia Universidade Católica do Rio Grande do Sul, PUCRS, Brazil" },
				{ name: "Prof. Dr. Wellistony Carvalho Viana", email: "wellistony_carvalho@hotmail.com", institution: "Universidade Federal do Piauí, UFPI, Brazil" },
				{ name: "Prof. Dr. Wolfgang Leo Maar", email: "wmaar@ufscar.br", institution: "Universidade Federal de São Carlos, UFSCar, Brazil" },
			],
		},
	];

	return (
		<>
			<LocationInfo>{t("aufklarung.editorialTeam.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
				{members.map(group => (
					<section key={group.role} className="mb-6">
						<h4 className="text-lg font-semibold">{group.role}</h4>
						{group.people.map(person => (
							<p key={person.name + person.email} className="mb-2 text-sm">
								{person.email ? (
									<CustomLink href={`mailto:${person.email}`} className="text-brand-accent hover:text-brand-secondary">
										{person.name}
									</CustomLink>
								) : (
									person.name
								)}
								{person.institution ? (
									<>
										{", "}{person.institution}
									</>
								) : null}
							</p>
						))}
					</section>
				))}
			</section>
		</>
	);
};

export const Route = createFileRoute("/editorial_team/")({
	component: EditorialTeam,
});
