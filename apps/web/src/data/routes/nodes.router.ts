import { tryCatch } from "@mckio/utils";
import { RPCError } from "@mrpc/core";
import { z } from "zod";
import { authedProcedure, requireSession } from "~/data";
import { authedApi } from "~/lib/api";
import type { NodeData, NodeType } from "~/lib/types";

export interface ApiNode {
	id: string;
	position: { x: number; y: number };
	type: NodeType;
	data: NodeData;
}

const upstream = async <T>(call: Promise<T>, message: string) => {
	const [data, error] = await tryCatch(call);

	if (error) throw new RPCError("INTERNAL_SERVER_ERROR", { message });

	return data;
};

export const nodesRouter = {
	/** `GET /api/nodes/{userId}/all` — the API scopes nodes by their creator. */
	list: authedProcedure.handler(async ({ context }) => {
		const { token, user } = requireSession(context);

		return upstream(
			authedApi(token)<ApiNode[]>(`/api/nodes/${user.id}/all`),
			"Could not load nodes",
		);
	}),

	get: authedProcedure
		.input(z.object({ id: z.string().min(1) }))
		.handler(async ({ context, input: { id } }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<ApiNode>(`/api/nodes/${id}`),
				"Could not load the node",
			);
		}),

	create: authedProcedure
		.input(z.custom<ApiNode>())
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<ApiNode>("/api/nodes", {
					method: "POST",
					body: input,
				}),
				"Could not create the node",
			);
		}),

	update: authedProcedure
		.input(z.custom<ApiNode>())
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<ApiNode>("/api/nodes", {
					method: "PUT",
					body: input,
				}),
				"Could not update the node",
			);
		}),

	remove: authedProcedure
		.input(z.object({ id: z.string().min(1) }))
		.handler(async ({ context, input: { id } }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)(`/api/nodes/${id}`, { method: "DELETE" }),
				"Could not delete the node",
			);
		}),

	/** `DELETE /api/nodes/{userId}/all` — the "reset" button in the navbar. */
	removeAll: authedProcedure.handler(async ({ context }) => {
		const { token, user } = requireSession(context);

		return upstream(
			authedApi(token)(`/api/nodes/${user.id}/all`, { method: "DELETE" }),
			"Could not reset the graph",
		);
	}),

	upload: authedProcedure
		.input(z.custom<ApiNode[]>())
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)("/api/nodes/upload", {
					method: "POST",
					body: input,
				}),
				"Could not upload nodes",
			);
		}),
};
