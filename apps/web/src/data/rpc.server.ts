import type { RouterClient } from "@mrpc/core";
import { createCaller } from "@mrpc/core/server";
import { appRouter } from "~/data/routes";
import { getSession } from "~/lib/session";

export const rpc: RouterClient<typeof appRouter> = createCaller(appRouter, {
	context: async () => ({ session: await getSession() }),
});
