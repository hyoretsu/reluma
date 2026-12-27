import { IoMdCloseCircleOutline } from "react-icons/io";

const NotFound = () => {
	return (
		<section className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center md:p-12">
			<IoMdCloseCircleOutline className="mb-4 text-6xl text-brand-accent" />
			<h2 className="text-2xl font-bold">Error 404</h2>
			<p className="text-brand-accent">Not Found</p>
		</section>
	);
};

export default NotFound;
