import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const srcDir = join(import.meta.dir, "..", "sdk", "core", "js", "src");
const apisDir = join(srcDir, "apis");

type Api = { className: string; version: string; words: string[] };
type Node = { api?: string; children: Map<string, Node> };

const camel = (words: string[]) =>
	words.map((w, i) => (i === 0 ? w.toLowerCase() : w)).join("");

const apis: Api[] = readdirSync(apisDir)
	.map((file) => file.match(/^(V\d+)(\w+)Api\.ts$/))
	.filter((m): m is RegExpMatchArray => m !== null)
	.map(([file, version, name]) => ({
		className: file.replace(/\.ts$/, ""),
		version,
		words: name.match(/[A-Z][a-z0-9]*/g) ?? [name],
	}))
	.sort((a, b) => a.className.localeCompare(b.className));

const versions = [...new Set(apis.map((a) => a.version))].sort();

function buildTree(group: Api[]): Node {
	const root: Node = { children: new Map() };
	const firstWordCounts = new Map<string, number>();
	for (const api of group) {
		const first = api.words[0];
		firstWordCounts.set(first, (firstWordCounts.get(first) ?? 0) + 1);
	}
	for (const api of group) {
		const [first, ...rest] = api.words;
		if ((firstWordCounts.get(first) ?? 0) > 1 && rest.length > 0) {
			const ns = camel([first]);
			const parent = root.children.get(ns) ?? { children: new Map() };
			parent.children.set(camel(rest), {
				api: api.className,
				children: new Map(),
			});
			root.children.set(ns, parent);
		} else {
			root.children.set(camel(api.words), {
				api: api.className,
				children: new Map(),
			});
		}
	}
	return root;
}

function renderType(node: Node, indent: string): string {
	const lines = [...node.children].map(([key, child]) =>
		child.api
			? `${indent}\treadonly ${key}: ${child.api};`
			: `${indent}\treadonly ${key}: ${renderType(child, `${indent}\t`)};`,
	);
	return `{\n${lines.join("\n")}\n${indent}}`;
}

function renderValue(node: Node, indent: string): string {
	const lines = [...node.children].map(([key, child]) =>
		child.api
			? `${indent}\t${key}: new ${child.api}(configuration),`
			: `${indent}\t${key}: ${renderValue(child, `${indent}\t`)},`,
	);
	return `{\n${lines.join("\n")}\n${indent}}`;
}

const imports = apis.map((a) => a.className).sort();

const classes = versions.map((version) => {
	const tree = buildTree(apis.filter((a) => a.version === version));
	const fields = [...tree.children]
		.map(([key, child]) =>
			child.api
				? `\treadonly ${key}: ${child.api};`
				: `\treadonly ${key}: ${renderType(child, "\t")};`,
		)
		.join("\n");
	const assignments = [...tree.children]
		.map(([key, child]) =>
			child.api
				? `\t\tthis.${key} = new ${child.api}(configuration);`
				: `\t\tthis.${key} = ${renderValue(child, "\t\t")};`,
		)
		.join("\n");
	return `export class ${version}Client {
${fields}

	constructor(config: Configuration | ConfigurationParameters = {}) {
		const configuration =
			config instanceof Configuration ? config : new Configuration(config);
${assignments}
	}
}`;
});

const output = `/* tslint:disable */
/* eslint-disable */
import {
${imports.map((name) => `\t${name},`).join("\n")}
} from "./apis/index";
import { Configuration, type ConfigurationParameters } from "./runtime";

${classes.join("\n\n")}
`;

writeFileSync(join(srcDir, "client.ts"), output);

const indexPath = join(srcDir, "index.ts");
const index = readFileSync(indexPath, "utf8");
const exportLine = 'export * from "./client";';
if (!index.includes(exportLine)) {
	writeFileSync(indexPath, `${index.trimEnd()}\n${exportLine}\n`);
}

console.log(`Generated ${versions.map((v) => `${v}Client`).join(", ")}`);
