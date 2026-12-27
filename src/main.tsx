import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { Providers } from "./Providers";

export const router = createRouter({
	routeTree,
});

ReactDOM.createRoot(document.getElementById("root")!).render(
	<React.StrictMode>
		<Providers>
			<RouterProvider router={router} routeTree={routeTree} />
		</Providers>
	</React.StrictMode>
);
