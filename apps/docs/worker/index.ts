import { resolveRedirect } from "./redirects";

interface Env {
	ASSETS: { fetch(request: Request | string): Promise<Response> };
}

const worker = {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname.includes("/__next.")) {
			return new Response(null, { status: 404 });
		}

		const target = resolveRedirect(url.pathname);
		if (target) {
			const location = new URL(target, url);
			location.search = url.search;
			if (!location.hash && !location.pathname.endsWith("/")) {
				location.pathname = `${location.pathname}/`;
			}
			return Response.redirect(location.toString(), 307);
		}

		const notFound = await env.ASSETS.fetch(new URL("/404/", url).toString());
		return new Response(notFound.body, {
			status: 404,
			headers: notFound.headers,
		});
	},
};

export default worker;
