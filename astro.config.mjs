import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import starbind from "starbind";

export default defineConfig({
	output: "server",
	// Public URLs carry no trailing slash (crz: Navigation)
	trailingSlash: "never",
	// Neither sessions nor image transforms are used: no KV or Images binding is provisioned
	session: false,
	adapter: cloudflare({ imageService: "passthrough" }),
	integrations: [react(), starbind()],
	vite: {
		ssr: {
			noExternal: ["@material/material-color-utilities"],
		},
	},
});
