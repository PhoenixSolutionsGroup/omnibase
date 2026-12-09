import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveRedirect } from "../worker/redirects";

const docsRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const contentRoot = join(docsRoot, "content", "docs");
const extraFiles = [join(docsRoot, "src", "app", "not-found.tsx")];

const generatedSection =
	/^(?:api|cli|nextjs|react|shadcn)\/(?:\d+\.\d+|dev)(?:\/|$)/;

type Page = {
	file: string;
	anchors: Set<string>;
};

function walk(dir: string, out: string[] = []): string[] {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name);
		if (entry.isDirectory()) walk(full, out);
		else if (/\.mdx?$/.test(entry.name)) out.push(full);
	}
	return out;
}

function routeFor(file: string): string {
	const rel = relative(contentRoot, file)
		.replace(/\\/g, "/")
		.replace(/\.mdx?$/, "");
	const withoutIndex = rel === "index" ? "" : rel.replace(/\/index$/, "");
	return `/${withoutIndex}`.replace(/\/+$/, "") || "/";
}

function slugify(text: string): string {
	return text
		.replace(/`([^`]*)`/g, "$1")
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/<[^>]+>/g, "")
		.replace(/[{}]/g, "")
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s-]/gu, "")
		.trim()
		.replace(/\s+/g, "-");
}

function anchorsFor(file: string): Set<string> {
	const anchors = new Set<string>();
	const seen = new Map<string, number>();
	let fence: string | null = null;

	for (const line of readFileSync(file, "utf-8").split("\n")) {
		const fenceMatch = /^(```+|~~~+)/.exec(line.trimStart());
		if (fenceMatch) {
			if (fence === null) fence = fenceMatch[1][0];
			else if (fenceMatch[1][0] === fence) fence = null;
			continue;
		}
		if (fence !== null) continue;

		const heading = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(line);
		if (!heading) continue;

		const base = slugify(heading[1]);
		const count = seen.get(base) ?? 0;
		seen.set(base, count + 1);
		anchors.add(count === 0 ? base : `${base}-${count}`);
	}

	return anchors;
}

const pages = new Map<string, Page>();
for (const file of walk(contentRoot)) {
	pages.set(routeFor(file), { file, anchors: anchorsFor(file) });
}

function checkTarget(raw: string): { path: string; hash: string } | null {
	const target = raw.trim();
	if (
		target === "" ||
		target.startsWith("#") ||
		target.startsWith("/#") ||
		/^[a-z][a-z0-9+.-]*:/i.test(target) ||
		target.startsWith("//") ||
		target.startsWith(".") ||
		target.includes("{") ||
		target.includes("$")
	) {
		return null;
	}
	if (!target.startsWith("/")) return null;

	const [beforeHash, ...hashParts] = target.split("#");
	const [pathname] = beforeHash.split("?");
	const normalized = pathname.replace(/\/+$/, "") || "/";
	return { path: normalized, hash: hashParts.join("#") };
}

function resolvePage(pathname: string): string | null {
	let current = pathname;
	for (let hop = 0; hop < 5; hop++) {
		if (pages.has(current)) return current;
		const redirected = resolveRedirect(current);
		if (!redirected) return null;
		const [path] = redirected.split("#");
		current = path.replace(/\/+$/, "") || "/";
	}
	return null;
}

const linkPattern = /\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
const hrefPattern = /href=["']([^"']+)["']/g;

const problems: string[] = [];

function checkFile(file: string) {
	let fence: string | null = null;
	const lines = readFileSync(file, "utf-8").split("\n");

	for (let index = 0; index < lines.length; index++) {
		const rawLine = lines[index];
		const fenceMatch = /^(```+|~~~+)/.exec(rawLine.trimStart());
		if (fenceMatch) {
			if (fence === null) fence = fenceMatch[1][0];
			else if (fenceMatch[1][0] === fence) fence = null;
			continue;
		}
		if (fence !== null) continue;

		const line = rawLine.replace(/`[^`]*`/g, "");
		for (const pattern of [linkPattern, hrefPattern]) {
			pattern.lastIndex = 0;
			for (const match of line.matchAll(pattern)) {
				const target = checkTarget(match[1]);
				if (!target) continue;

				const page = resolvePage(target.path);
				if (!page) {
					problems.push(
						`${relative(docsRoot, file)}:${index + 1} -> ${match[1]}`,
					);
					continue;
				}

				if (target.hash) {
					const anchors = pages.get(page)?.anchors;
					if (anchors && !anchors.has(decodeURIComponent(target.hash))) {
						problems.push(
							`${relative(docsRoot, file)}:${index + 1} -> ${match[1]} (missing anchor)`,
						);
					}
				}
			}
		}
	}
}

for (const [route, page] of pages) {
	if (generatedSection.test(route.replace(/^\//, "") + "/")) continue;
	checkFile(page.file);
}

for (const file of extraFiles) checkFile(file);

if (problems.length > 0) {
	console.error(`Found ${problems.length} broken internal link(s):`);
	for (const problem of problems) console.error(`  ${problem}`);
	process.exit(1);
}

console.log("All internal documentation links resolve.");
