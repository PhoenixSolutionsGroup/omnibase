import { Configuration } from "@omnibase/sdk";

export type OmnibaseOptions = {
	basePath: string;
	apiKey: string;
};

export const createConfig = (opts: OmnibaseOptions) =>
	new Configuration({
		basePath: opts.basePath,
		headers: { "X-Service-Key": opts.apiKey },
	});
