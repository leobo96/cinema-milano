import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		// Piping makes client and server re-log each other in a loop (multi-GB logs).
		devtools({ consolePiping: { enabled: false } }),
		nitro(),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
		paraglideVitePlugin({
			project: "./project.inlang",
			outdir: "./src/paraglide",
			strategy: ["baseLocale"],
			emitTsDeclarations: true,
		}),
	],
});

export default config;
