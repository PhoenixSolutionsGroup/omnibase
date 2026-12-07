import { docs } from "fumadocs-mdx:collections/server";
import type * as PageTree from "fumadocs-core/page-tree";
import { type InferPageType, llms, loader } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/lucide-icons";
import { openapiPlugin } from "fumadocs-openapi/server";
import apiLlms from "../../content/api-llms.json";
import aliasData from "../../content/version-aliases.json";
import fallbackData from "../../content/version-fallbacks.json";
import versionData from "../../content/versions.json";

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
	baseUrl: "/",
	source: docs.toFumadocsSource(),
	plugins: [lucideIconsPlugin(), openapiPlugin()],
});

const versions = versionData as Partial<Record<string, string>>;
const aliases = aliasData as Partial<Record<string, Record<string, string>>>;
const fallbacks = fallbackData as Partial<
	Record<string, Record<string, Record<string, string>>>
>;
const versionedSections = new Set(["api", "cli", "nextjs", "react", "shadcn"]);

function resolveLatestVersion(section: string): string | undefined {
	const seen = new Set<string>();
	let current: string | undefined = versions[section];
	while (current && !seen.has(current)) {
		seen.add(current);
		const next = aliases[section]?.[current];
		if (!next) return current;
		current = next;
	}
	return current;
}

function resolveAlias(section: string, version: string): string {
	const seen = new Set<string>();
	let current = version;
	while (!seen.has(current)) {
		seen.add(current);
		const next = aliases[section]?.[current];
		if (!next) return current;
		current = next;
	}
	return current;
}

function latestVersionSet(section: string): Set<string> {
	const result = new Set<string>();
	const latest = resolveLatestVersion(section);
	if (!latest) return result;
	result.add(latest);
	for (const target of Object.values(fallbacks[section]?.[latest] ?? {})) {
		result.add(resolveAlias(section, target));
	}
	return result;
}

function isLatestVersion(section: string, version: string): boolean {
	return latestVersionSet(section).has(version);
}

export function isLatestVersionPage(page: InferPageType<typeof source>) {
	const [section, version] = page.slugs;
	if (!section || !versionedSections.has(section)) return true;
	if (!version || version === "dev") return true;
	return isLatestVersion(section, version);
}

export function getPageImage(page: InferPageType<typeof source>) {
	const slugs = [...page.slugs];
	const [section, version] = slugs;

	const latest = section ? resolveLatestVersion(section) : undefined;
	if (
		section &&
		version &&
		latest &&
		version !== "dev" &&
		versionedSections.has(section) &&
		!latestVersionSet(section).has(version)
	) {
		const pathKey = slugs.slice(2).join("/");
		const fallback = fallbacks[section]?.[versions[section] ?? ""]?.[pathKey];
		slugs[1] = fallback ? resolveAlias(section, fallback) : latest;
	}

	const segments = [...slugs, "image.png"];

	return {
		segments,
		url: `/og/docs/${segments.join("/")}`,
	};
}

type TreeFolder = PageTree.Folder;

function collectItems(
	folder: TreeFolder,
	out: PageTree.Item[] = [],
): PageTree.Item[] {
	if (folder.index) out.push(folder.index);
	for (const child of folder.children) {
		if (child.type === "page") out.push(child);
		if (child.type === "folder") collectItems(child, out);
	}
	return out;
}

function findPath(
	nodes: PageTree.Node[],
	url: string,
): PageTree.Node[] | undefined {
	for (const node of nodes) {
		if (node.type === "page" && node.url === url) return [node];
		if (node.type !== "folder") continue;
		if (node.index?.url === url) return [node, node.index];
		const rest = findPath(node.children, url);
		if (rest) return [node, ...rest];
	}
}

function relativeRef(
	folder: TreeFolder,
	item: PageTree.Item,
): string | undefined {
	const prefix = folder.$ref && `${folder.$ref.folder}/`;
	if (prefix && item.$ref?.startsWith(prefix))
		return item.$ref.slice(prefix.length);
}

function collapseRoot(folder: TreeFolder, projected: Set<string>): TreeFolder {
	const items = collectItems(folder);
	const kept = items.filter((item) => {
		const ref = relativeRef(folder, item);
		return item !== folder.index && ref !== undefined && projected.has(ref);
	});
	if (!folder.index && kept.length === 0) {
		const first = items.find((item) => !item.external);
		if (first) kept.push(first);
	}
	return { ...folder, children: kept };
}

function pruneNode(
	node: PageTree.Node,
	active: Set<PageTree.Node>,
	projected: Set<string>,
): PageTree.Node {
	if (node.type !== "folder") return node;
	if (node.root && !active.has(node)) return collapseRoot(node, projected);
	return {
		...node,
		children: node.children.map((child) => pruneNode(child, active, projected)),
	};
}

function withChangelogTabs(tree: PageTree.Root): PageTree.Root {
	return {
		...tree,
		children: tree.children.map((node) => {
			if (node.type !== "folder" || node.root !== true) return node;
			const isLanding = (item: PageTree.Node): item is PageTree.Item =>
				item.type === "page" && versionedSections.has(item.url.slice(1));
			const landing =
				node.index && isLanding(node.index)
					? node.index
					: node.children.find(isLanding);
			if (!landing) return node;
			const changelog: TreeFolder = {
				type: "folder",
				$id: `${node.$id ?? landing.url}:changelog`,
				name: "Changelog",
				root: landing.url.slice(1),
				children: [{ ...landing, name: "Changelog" }],
			};
			return {
				...node,
				index: node.index === landing ? undefined : node.index,
				children: [
					...node.children.filter((child) => child !== landing),
					changelog,
				],
			};
		}),
	};
}

function cloneTreeNode(node: PageTree.Node): PageTree.Node {
	if (node.type === "folder") {
		return {
			...node,
			index: node.index ? { ...node.index } : undefined,
			children: node.children.map(cloneTreeNode),
		};
	}
	if (node.type === "page") return { ...node };
	return node;
}

function rewriteVersionUrl(
	url: string,
	section: string,
	from: string,
	to: string,
): string {
	const fromRoot = `/${section}/${from}`;
	const toRoot = `/${section}/${to}`;
	if (url === fromRoot) return toRoot;
	if (url.startsWith(`${fromRoot}/`))
		return toRoot + url.slice(fromRoot.length);
	return url;
}

function cloneNodeWithVersion(
	node: PageTree.Node,
	section: string,
	from: string,
	to: string,
): PageTree.Node {
	if (node.type === "page") {
		return {
			...node,
			url: rewriteVersionUrl(node.url, section, from, to),
		};
	}
	if (node.type === "folder") {
		return {
			...node,
			index: node.index
				? {
						...node.index,
						url: rewriteVersionUrl(node.index.url, section, from, to),
					}
				: undefined,
			children: node.children.map((child) =>
				cloneNodeWithVersion(child, section, from, to),
			),
		};
	}
	return node;
}

function findVersionFolder(
	nodes: PageTree.Node[],
	section: string,
	version: string,
): PageTree.Folder | undefined {
	for (const node of nodes) {
		if (node.type !== "folder") continue;
		if (node.root === section && node.name === version) return node;
		const nested = findVersionFolder(node.children, section, version);
		if (nested) return nested;
	}
}

function findNodeByKey(
	folder: PageTree.Folder,
	section: string,
	version: string,
	key: string,
): PageTree.Node | undefined {
	const targetUrl = key
		? `/${section}/${version}/${key}`
		: `/${section}/${version}`;

	const search = (nodes: PageTree.Node[]): PageTree.Node | undefined => {
		for (const node of nodes) {
			if (node.type === "page" && node.url === targetUrl) return node;
			if (node.type !== "folder") continue;
			if (node.index?.url === targetUrl) return node;
			const nested = search(node.children);
			if (nested) return nested;
		}
	};

	return search(folder.children);
}

function folderNameFromKey(key: string): string {
	return (
		key
			.split("/")
			.at(-1)
			?.replace(/-/g, " ")
			.replace(/\b\w/g, (char) => char.toUpperCase()) ?? key
	);
}

function nodeKey(
	node: PageTree.Node,
	section: string,
	version: string,
): string | undefined {
	const prefix = `/${section}/${version}`;
	const url =
		node.type === "page"
			? node.url
			: node.type === "folder"
				? node.index?.url
				: undefined;
	if (!url) return undefined;
	if (url === prefix) return "";
	if (!url.startsWith(`${prefix}/`)) return undefined;
	return url.slice(prefix.length + 1);
}

function ensureFolder(
	active: PageTree.Folder,
	section: string,
	version: string,
	targetFolder: PageTree.Folder | undefined,
	targetVersion: string,
	key: string,
): PageTree.Folder {
	if (!key) return active;

	const existing = findNodeByKey(active, section, version, key);
	if (existing?.type === "folder") return existing;

	const segments = key.split("/");
	const name = segments.pop();
	const parent = ensureFolder(
		active,
		section,
		version,
		targetFolder,
		targetVersion,
		segments.join("/"),
	);
	if (!name) return parent;

	const targetNode = targetFolder
		? findNodeByKey(targetFolder, section, targetVersion, key)
		: undefined;

	let folder: PageTree.Folder;
	if (targetNode?.type === "folder") {
		folder = {
			...targetNode,
			index: targetNode.index
				? {
						...targetNode.index,
						url: rewriteVersionUrl(
							targetNode.index.url,
							section,
							targetVersion,
							version,
						),
					}
				: undefined,
			children: [],
		};
	} else if (targetNode?.type === "page") {
		folder = {
			type: "folder",
			name: targetNode.name,
			index: {
				...targetNode,
				url: rewriteVersionUrl(targetNode.url, section, targetVersion, version),
			},
			children: [],
		};
	} else {
		folder = {
			type: "folder",
			name: folderNameFromKey(key),
			children: [],
		};
	}

	parent.children.push(folder);
	return folder;
}

function addFallbackNodes(
	active: PageTree.Folder,
	section: string,
	version: string,
	tree: PageTree.Node[],
): void {
	const sectionFallbacks = fallbacks[section]?.[version];
	if (!sectionFallbacks) return;

	const keys = Object.keys(sectionFallbacks).sort((a, b) => a.localeCompare(b));
	const order = new Map<string, number>();
	for (const key of keys) {
		if (!key) continue;
		if (findNodeByKey(active, section, version, key)) continue;

		const targetVersion = sectionFallbacks[key];
		if (!targetVersion) continue;
		const targetFolder = findVersionFolder(tree, section, targetVersion);
		if (!targetFolder) continue;

		for (const [index, child] of targetFolder.children.entries()) {
			const childKey = nodeKey(child, section, targetVersion);
			if (childKey !== undefined && !order.has(childKey))
				order.set(childKey, index);
		}

		const targetNode = findNodeByKey(targetFolder, section, targetVersion, key);
		if (!targetNode) continue;

		const segments = key.split("/");
		const name = segments.pop();
		if (!name) continue;

		const parent = ensureFolder(
			active,
			section,
			version,
			targetFolder,
			targetVersion,
			segments.join("/"),
		);
		parent.children.push(
			cloneNodeWithVersion(targetNode, section, targetVersion, version),
		);
	}

	if (order.size === 0) return;

	const rank = (node: PageTree.Node): number => {
		const key = nodeKey(node, section, version);
		if (key === "") return -1;
		if (key === undefined) return Number.MAX_SAFE_INTEGER;
		return order.get(key) ?? Number.MAX_SAFE_INTEGER;
	};
	active.children.sort((a, b) => rank(a) - rank(b));
}

function replaceVersionFolder(
	nodes: PageTree.Node[],
	section: string,
	version: string,
	transform: (folder: PageTree.Folder) => PageTree.Folder,
): PageTree.Node[] {
	return nodes.map((node) => {
		if (node.type !== "folder") return node;
		if (node.root === section && node.name === version) {
			return transform(cloneTreeNode(node) as PageTree.Folder);
		}
		return {
			...node,
			children: replaceVersionFolder(
				node.children,
				section,
				version,
				transform,
			),
		};
	});
}

function withVersionFallbacks(
	tree: PageTree.Root,
	page: InferPageType<typeof source>,
): PageTree.Root {
	const [section, version] = page.slugs;
	if (!section || !version || version === "dev") return tree;
	if (!versionedSections.has(section)) return tree;
	if (!fallbacks[section]?.[version]) return tree;

	return {
		...tree,
		children: replaceVersionFolder(
			tree.children,
			section,
			version,
			(folder) => {
				addFallbackNodes(folder, section, version, tree.children);
				return folder;
			},
		),
	};
}

export function getPageTreeFor(
	page: InferPageType<typeof source>,
): PageTree.Root {
	const tree = withVersionFallbacks(
		withChangelogTabs(source.getPageTree()),
		page,
	);
	const path = findPath(tree.children, page.url) ?? [];
	const item = path.at(-1);
	const projected = new Set<string>();
	if (item?.type === "page") {
		for (const node of path) {
			if (node.type !== "folder" || !node.root) continue;
			const ref = relativeRef(node, item);
			if (ref) projected.add(ref);
		}
	}
	const active = new Set(path);
	return {
		...tree,
		children: tree.children.map((child) =>
			renameApiOperation(pruneNode(child, active, projected)),
		),
	};
}

function firstPageUrl(nodes: PageTree.Node[]): string | undefined {
	for (const node of nodes) {
		if (node.type === "page") return node.url;
		if (node.type === "folder") {
			const url = node.index?.url ?? firstPageUrl(node.children);
			if (url) return url;
		}
	}
}

function operationName(url: string): string | undefined {
	const segments = url.split("/").filter(Boolean);
	if (segments[0] !== "api" || segments.length < 4) return undefined;
	return segments.at(-1);
}

function renameApiOperation(node: PageTree.Node): PageTree.Node {
	if (node.type === "page") {
		const name = operationName(node.url);
		return name && name !== node.name ? { ...node, name } : node;
	}
	if (node.type === "folder") {
		return { ...node, children: node.children.map(renameApiOperation) };
	}
	return node;
}

function pruneLatestFolder(folder: TreeFolder): TreeFolder {
	const url = folder.index?.url ?? firstPageUrl(folder.children);
	const section = url?.split("/")[1];

	const children = folder.children.flatMap((child) => {
		if (
			child.type === "folder" &&
			section &&
			versionedSections.has(section) &&
			typeof child.root === "string" &&
			child.name !== "dev" &&
			typeof child.name === "string" &&
			!isLatestVersion(section, child.name)
		) {
			return [];
		}

		return [child.type === "folder" ? pruneLatestFolder(child) : child];
	});

	return { ...folder, children };
}

function pruneLatestTree(tree: PageTree.Root): PageTree.Root {
	return {
		...tree,
		children: tree.children.map((child) =>
			child.type === "folder" ? pruneLatestFolder(child) : child,
		),
	};
}

const latestSource = {
	...source,
	getPages: (...args: Parameters<typeof source.getPages>) =>
		source.getPages(...args).filter(isLatestVersionPage),
	getPageTree: (...args: Parameters<typeof source.getPageTree>) =>
		pruneLatestTree(source.getPageTree(...args)),
} as typeof source;

export const docsLlms = llms(latestSource, {
	renderPage: async (page) => {
		const generated = apiLlms[page.url as keyof typeof apiLlms];
		if (generated) return generated;

		const processed = await page.data.getText("processed");
		const body = processed
			.replace(/^# .*\n+/, "")
			.replace(
				/\{\/\*\s*This file was generated by Fumadocs[\s\S]*?\*\/\}\n*/g,
				"",
			)
			.replace(
				/<Cards>\s*<Card title="([^"]+)" href="([^"]+)" \/>\s*<\/Cards>/g,
				"[$1]($2)",
			)
			.replace(/^<\/?Changelog(?:Filter|Entry)\b[^\n]*>\n+/gm, "")
			.trim();
		return `# ${page.data.title} (${page.url})\n\n${body}`;
	},
});
