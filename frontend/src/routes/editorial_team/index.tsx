import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const EditorialTeam = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.editorialTeam.title");

	const members = [
		{
			people: [
				{
					email: "blsic@hotmail.com",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. Betto Leite da Silva",
				},
			],
			role: "Editor",
		},
		{
			people: [
				{
					email: "andersondarc@uai.com.br",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. Anderson D'Arc Ferreira",
				},
				{
					email: "jlubenow@hotmail.com",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. Jorge Adriano Lubenow",
				},
				{
					email: "robsonccordeiro@bol.com.br",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. Robson Costa Cordeiro",
				},
			],
			role: "Editores Associados",
		},
		{
			people: [
				{
					email: "hyoretsu@gmail.com",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Aran Leite de Gusmão",
				},
			],
			role: "Editor de Design Gráfico e Editoração Eletrônica",
		},
		{
			people: [
				{
					email: "andersondarc@uai.com.br",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. Anderson D'Arc Ferreira",
				},
				{
					email: "angmich@tin.it",
					institution: "University of Turin, UNITO, Italy",
					name: "Profa. Dra. Angela Michelis",
				},
				{
					email: "iulianapostu76@gmail.com",
					institution: "University of Bucharest, UniBuc, Romania",
					name: "Prof. Dr. Apostu Iulian",
				},
				{
					email: "campillo@um.es",
					institution: "Universidad de Murcia, Spain",
					name: "Prof. Dr. Antonio Campillo Meseguer",
				},
				{
					email: "blsic@hotmail.com",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. Betto Leite da Silva",
				},
				{
					email: "candida.jaci@gmail.com",
					institution: "Université du Quebec à Montréal/UFPB, Canada",
					name: "Profa. Dra. Candida Jaci de Sousa Melo",
				},
				{
					institution: "Universidad de Caldas, Colombia",
					name: "Prof. Dr. Carlos Emilio Garcia Duque",
				},
				{
					email: "jlubenow@hotmail.com",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. Jorge Adriano Lubenow",
				},
				{
					email: "djvdutra@yahoo.com.br",
					institution: "Universidade Federal de Santa Catarina, UFSC, Brazil",
					name: "Prof. Dr. Delamar José Volpato Dutra",
				},
				{
					institution: "Pontifícia Universidade Católica do Rio Grande do Sul, PUCRS, Brazil",
					name: "Prof. Dr. Ernildo J. Stein",
				},
				{
					email: "mariusesi@yahoo.com",
					institution: "Stefan cel Mare University of Suceava, USV, Romania",
					name: "Prof. Dr. Esi Marius Costel",
				},
				{
					email: "gianluca.garelli@unifi.it",
					institution: "Università degli Studi di Firenze, UniFI, Italy",
					name: "Prof. Dr. Gianluca Garelli",
				},
				{
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. Giovanni da Silva Queiroz",
				},
				{
					email: "brunkhorst@uni-flensburg.de",
					institution: "Europa-Universität Flensburg, EUF, Germany",
					name: "Prof. Dr. Hauke Brunkhorst",
				},
				{
					email: "signus@ufpi.edu.br",
					institution: "Universidade Federal do Piauí, UFPI, Brazil",
					name: "Prof. Dr. Helder Buenos Aires de Carvalho",
				},
				{
					email: "jelson.oliveira@pucpr.br",
					institution: "Pontifícia Universidade Católica do Paraná, PUCPR, Brazil",
					name: "Prof. Dr. Jelson Roberto de Oliveira",
				},
				{
					email: "jtrin41@gmail.com",
					institution: "Universidade Federal da Paraíba, UFPB, Brazil",
					name: "Prof. Dr. José G. Trindade Santos",
				},
				{
					email: "jper@ufrgs.br",
					institution: "Universidade Federal do Rio Grande do Sul, UFRGS, Brazil",
					name: "Prof. Dr. José Pinheiro Pertille",
				},
				{
					email: "lblaraujo@gmail.com",
					institution: "Universidade Estadual do Rio de Janeiro, UERJ, Brazil",
					name: "Prof. Dr. Luis Bernardo Leite Araújo",
				},
				{
					institution: "Universidade Federal do Ceará, UFC, Brazil",
					name: "Prof. Dr. Luiz Felipe N. A. S. Sahd",
				},
				{
					email: "luizrouanet@terra.com.br",
					institution: "Universidade Federal de São João del-Rei, UFSJ, Brazil",
					name: "Prof. Dr. Luiz Paulo Rouanet",
				},
				{
					email: "carvalho.marcelo@uol.com.br",
					institution: "Universidade Federal de São Paulo, Unifesp, Brazil",
					name: "Prof. Dr. Marcelo Silva Carvalho",
				},
				{
					email: "massimo.mori@unito.it",
					institution: "Università di Torino, UNITO, Italy",
					name: "Prof. Dr. Massimo Mori",
				},
				{
					email: "gonzalezvalerio@gmail.com",
					institution: "Universidad Nacional Autónoma de México, UNAM, Mexico",
					name: "Profa. Dra. María Antonia González Valerio",
				},
				{
					institution: "Universidade de São Paulo, USP, Brazil",
					name: "Profa. Dra. Maria das Graças de Souza",
				},
				{
					email: "nythamar.oliveira@pucrs.br",
					institution: "Pontifícia Universidade Católica do Rio Grande do Sul, PUCRS, Brazil",
					name: "Prof. Dr. Nythamar F. de Oliveira",
				},
				{
					email: "wellistony_carvalho@hotmail.com",
					institution: "Universidade Federal do Piauí, UFPI, Brazil",
					name: "Prof. Dr. Wellistony Carvalho Viana",
				},
				{
					email: "wmaar@ufscar.br",
					institution: "Universidade Federal de São Carlos, UFSCar, Brazil",
					name: "Prof. Dr. Wolfgang Leo Maar",
				},
			],
			role: "Conselho Editorial",
		},
	];

	return (
		<>
			<LocationInfo>{t("aufklarung.editorialTeam.title")}</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
				{members.map(group => (
					<section className="mb-6" key={group.role}>
						<h4 className="text-lg font-semibold">{group.role}</h4>
						{group.people.map(person => (
							<p className="mb-2 text-sm" key={person.name + person.email}>
								{person.email ? (
									<CustomLink
										className="text-brand-accent hover:text-brand-secondary"
										href={`mailto:${person.email}`}
									>
										{person.name}
									</CustomLink>
								) : (
									person.name
								)}
								{person.institution ? (
									<>
										{", "}
										{person.institution}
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
