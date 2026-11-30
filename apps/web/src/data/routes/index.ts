import "server-only";

import type { InferRouterOutputs } from "@mrpc/core";
import { authRouter } from "~/data/routes/auth.router";
import { edgesRouter } from "~/data/routes/edges.router";
import { nodesRouter } from "~/data/routes/nodes.router";

export const appRouter = {
	auth: authRouter,
	nodes: nodesRouter,
	edges: edgesRouter,
};

export type AppRouter = typeof appRouter;

export type RouterOutputs = InferRouterOutputs<AppRouter>;
