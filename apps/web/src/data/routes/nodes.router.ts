import { tryCatch } from "@mckio/utils";
import { RPCError } from "@mrpc/core";
import type { Node } from "reactflow";
import { z } from "zod";
import { authedProcedure, requireSession } from "~/data";
import { authedApi } from "~/lib/api";

const upstream = async <T>(call: Promise<T>, message: string) => {
	const [data, error] = await tryCatch(call);

	if (error) throw new RPCError("INTERNAL_SERVER_ERROR", { message });

	return data;
};

export const nodesRouter = {
	list: authedProcedure.handler(async ({ context }) => {
		const { token, user } = requireSession(context);

		return upstream(
			authedApi(token)<Node[]>(`/api/nodes/${user.id}/all`),
			"Could not load nodes",
		);
	}),

	get: authedProcedure
		.input(z.object({ id: z.string().min(1) }))
		.handler(async ({ context, input: { id } }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<Node>(`/api/nodes/${id}`),
				"Could not load the node",
			);
		}),

	create: authedProcedure
		.input(z.custom<Node>())
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<Node>("/api/nodes", {
					method: "POST",
					body: input,
				}),
				"Could not create the node",
			);
		}),

	update: authedProcedure
		.input(z.custom<Node>())
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<Node>("/api/nodes", {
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

	removeAll: authedProcedure.handler(async ({ context }) => {
		const { token, user } = requireSession(context);

		return upstream(
			authedApi(token)(`/api/nodes/${user.id}/all`, { method: "DELETE" }),
			"Could not reset the graph",
		);
	}),

	upload: authedProcedure
		.input(z.custom<Node[]>())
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
