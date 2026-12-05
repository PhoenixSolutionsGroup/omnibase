import { defineConfig } from "tsup";

export default defineConfig({
	entry: ["src/index.ts"],
	format: ["esm", "cjs"],
	dts: true,
	external: ["react", "react-dom", "@omnibase/ui-core"],
	clean: true,
	tsconfig: "tsconfig.json",
	banner: {
		js: '"use client";',
	},
});
