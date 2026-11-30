import { createFetchHandler } from "@mrpc/core/server";
import { appRouter } from "~/data/routes";
import { getSession } from "~/lib/session";

const handler = createFetchHandler(appRouter, {
	prefix: "/api/rpc",
	context: async () => ({ session: await getSession() }),
	onError: (error) => console.error("[rpc]", error),
});

export const POST = handler;
