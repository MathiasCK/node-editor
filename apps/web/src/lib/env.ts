import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	server: {
		API_URL: z
			.string()
			.min(1)
			.describe("Origin of @node-editor/api, read by the mrpc handlers"),
	},
	clientPrefix: "NEXT_PUBLIC_",
	client: {
		NEXT_PUBLIC_API_URL: z
			.string()
			.min(1)
			.describe("Origin of @node-editor/api — the ASP.NET Core backend"),
		NEXT_PUBLIC_SITE_URL: z
			.string()
			.url()
			.default("http://localhost:3000")
			.describe("Public origin of this app, used to build canonical URLs"),
	},
	runtimeEnv: {
		API_URL: process.env.API_URL,
		NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
		NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
	},
	emptyStringAsUndefined: true,
});
