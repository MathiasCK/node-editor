import { createSeo } from "@mckio/next/seo";
import { env } from "~/lib/env";

export const seo = createSeo({
	baseUrl: env.NEXT_PUBLIC_SITE_URL,
	siteName: "Node Editor",
	locales: ["en"],
	defaultLocale: "en",
	titleTemplate: "%s · Node Editor",
	index: false,
});
