import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import CustomLink from "@/components/Link";
import LocationInfo from "@/components/LocationInfo";

const issues = [
	{
		number: "19",
		title: "Dossiê Sartre",
		volume: "v. 7 n. Especial (2020)",
		cover: "/images/tmp/cover-19.png",
	},
	{
		number: "18",
		title: "Revista Aufklärung. v. 6, n. 3 (2019), Setembro-Dezembro",
		volume: "v. 6 n. 3 (2019)",
		cover: "/images/tmp/cover-18.png",
	},
	{
		number: "17",
		title: "Revista Aufklärung. Leibniz: no coração da metafísica. v. 4, n. esp. (2019), Novembro",
		volume: "v. 6 n. esp. (2019)",
		cover: "/images/tmp/cover-17.png",
	},
	{
		number: "16",
		title: "Revista Aufklärung. v. 6, n. 2 (2019), Maio-Agosto",
		volume: "v. 6 n. 2 (2019)",
		cover: "/images/tmp/cover-16.png",
	},
	{
		number: "15",
		title: "Revista Aufklärung. v. 6, n. 1 (2019), Janeiro-Abril",
		volume: "v. 6 n. 1 (2019)",
		cover: "/images/tmp/cover-15.png",
	},
	{
		number: "14",
		title: "Revista Aufklärung. v.5, n. 3 (2019), Setembro-Dezembro",
		volume: "v. 5 n. 3 (2018)",
		cover: "/images/tmp/cover-14.png",
	},
	{
		number: "13",
		title: "Revista Aufklärung. v.5, n. 2 (2019), Maio-Agosto",
		volume: "v. 5 n. 2 (2018)",
		cover: "/images/tmp/cover-13.png",
	},
	{
		number: "12",
		title: "Revista Aufklärung. v. 5, n. 1 (2018), Janeiro-Abril",
		volume: "v. 5 n. 1 (2018)",
		cover: "/images/tmp/cover-12.png",
	},
	{
		number: "11",
		title: "Revista Aufklärung. v. 4, n. 3 (2017), Setembro-Dezembro",
		volume: "v. 4 n. 3 (2017)",
		cover: "/images/tmp/cover-11.png",
	},
	{
		number: "10",
		title: "Revista Aufklärung. Linguagem e Poesia – Uma interlocução com Heidegger, Vol.4, n. esp. (2017), Setembro",
		volume: "v. 4 n. esp. (2017)",
		cover: "/images/tmp/cover-10.png",
	},
	{
		number: "9",
		title: "Revista Aufklärung. v. 4, n. 2 (2017), Maio-Agosto",
		volume: "v. 4 n. 2 (2017)",
		cover: "/images/tmp/cover-9.png",
	},
	{
		number: "8",
		title: "Revista Aufklärung. Dossiê Teoria Crítica, Política e Direito, v. 4, n. esp. (2017), Maio",
		volume: "v. 4 n. esp. (2017)",
		cover: "/images/tmp/cover-8.png",
	},
	{
		number: "7",
		title: "Revista Aufklärung. v. 4, n. 1 (2017), Janeiro-Abril",
		volume: "v. 4 n. 1 (2017)",
		cover: "/images/tmp/cover-7.png",
	},
	{
		number: "6",
		title: "Revista Aufklärung. v. 3, n. 2 (2016), Julho-Dezembro",
		volume: "v. 3 n. 2 (2016)",
		cover: "/images/tmp/cover-6.png",
	},
	{
		number: "5",
		title: "Revista Aufklärung. v. 3, n. 1 (2016), Janeiro-Junho",
		volume: "v. 3 n. 1 (2016)",
		cover: "/images/tmp/cover-5.png",
	},
	{
		number: "4",
		title: "Revista Aufklärung. v. 2, n. 2 (2015), Julho-Dezembro",
		volume: "v. 2 n. 2 (2015)",
		cover: "/images/tmp/cover-4.png",
	},
	{
		number: "3",
		title: "Revista Aufklärung. v. 2, n. 1 (2015), Janeiro-Junho",
		volume: "v. 2 n. 1 (2015)",
		cover: "/images/tmp/cover-3.png",
	},
	{
		number: "2",
		title: "Revista Aufklärung. v. 1, n. 2 (2014), Julho-Dezembro",
		volume: "v. 1 n. 2 (2014)",
		cover: "/images/tmp/cover-2.png",
	},
	{
		number: "1",
		title: "Revista Aufklärung. v. 1, n. 1 (2014), Janeiro-Junho",
		volume: "v. 1 n. 1 (2014)",
		cover: "/images/tmp/cover-1.png",
	},
];

const Archives = () => {
	const { t } = useTranslation();
	document.title = t("aufklarung.issues.title");

	return (
		<>
			<LocationInfo>Arquivos</LocationInfo>
			<section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
				{issues.map(issue => (
					<section key={issue.number} className="border-b border-brand-border pb-6 mb-6 last-of-type:border-0 last-of-type:mb-0">
						<CustomLink href={`/issues/${issue.number}`}>
							<img src={issue.cover} alt="Capa da edição" className="h-32 object-cover rounded mb-2" />
						</CustomLink>
						<div>
							<h4 className="text-lg font-bold mb-1">
								<CustomLink href={`/issues/${issue.number}`}>{issue.title}</CustomLink>
							</h4>
							<span className="block text-brand-accent text-sm mb-2">{issue.volume}</span>
							<p className="text-sm">
								As opiniões e conceitos veiculados por este periódico são de responsabilidade dos seus
								autores, que gozam de plena liberdade de opinião e de crítica.
							</p>
						</div>
					</section>
				))}
			</section>
		</>
	);
};

export const Route = createFileRoute("/issues/")({
	component: Archives,
});
