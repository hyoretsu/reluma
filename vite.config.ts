import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";
import "dotenv/config";

export default defineConfig({
	build: {
		minify: false,
		sourcemap: false,
		target: "es2022",
	},
	clearScreen: false,
	envPrefix: ["VITE_"],
	plugins: [tanstackRouter({ autoCodeSplitting: true, routeFileIgnorePattern: "^components$" }), react(), svgr()],
	resolve: {
		tsconfigPaths: true,
	},
	server: {
		host: true,
		port: 5173,
		strictPort: true,
	},
});
