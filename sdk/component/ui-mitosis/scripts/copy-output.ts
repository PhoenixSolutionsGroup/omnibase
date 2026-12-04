import { existsSync } from "node:fs";
import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";

const root = import.meta.dir.replace(/\/scripts$/, "");

const targets = [
	{ from: "output/react", to: "../ui-react/src/generated" },
	{ from: "output/vue", to: "../ui-vue/src/generated" },
];

for (const target of targets) {
	const source = path.join(root, target.from);
	if (!existsSync(source)) {
		throw new Error(`Missing Mitosis output at ${source}`);
	}

	// `mitosis build` keeps the `src/` prefix from the source files.
	const withSrc = path.join(source, "src");
	const actual = existsSync(withSrc) ? withSrc : source;
	const destination = path.join(root, target.to);

	await rm(destination, { recursive: true, force: true });
	await mkdir(path.dirname(destination), { recursive: true });
	await cp(actual, destination, { recursive: true });
}
