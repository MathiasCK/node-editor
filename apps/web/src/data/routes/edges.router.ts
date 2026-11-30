import { tryCatch } from "@mckio/utils";
import { RPCError } from "@mrpc/core";
import type { Edge } from "reactflow";
import { z } from "zod";
import { authedProcedure, requireSession } from "~/data";
import { authedApi } from "~/lib/api";

const upstream = async <T>(call: Promise<T>, message: string) => {
	const [data, error] = await tryCatch(call);

	if (error) throw new RPCError("INTERNAL_SERVER_ERROR", { message });

	return data;
};

export const edgesRouter = {
	list: authedProcedure.handler(async ({ context }) => {
		const { token, user } = requireSession(context);

		return upstream(
			authedApi(token)<Edge[]>(`/api/edges/${user.id}/all`),
			"Could not load edges",
		);
	}),

	get: authedProcedure
		.input(z.object({ id: z.string().min(1) }))
		.handler(async ({ context, input: { id } }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<Edge>(`/api/edges/${id}`),
				"Could not load the edge",
			);
		}),

	create: authedProcedure
		.input(z.custom<Edge>())
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<Edge>("/api/edges", {
					method: "POST",
					body: input,
				}),
				"Could not create the edge",
			);
		}),

	update: authedProcedure
		.input(z.custom<Edge>())
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)<Edge>("/api/edges", {
					method: "PUT",
					body: input,
				}),
				"Could not update the edge",
			);
		}),

	remove: authedProcedure
		.input(z.object({ id: z.string().min(1) }))
		.handler(async ({ context, input: { id } }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)(`/api/edges/${id}`, { method: "DELETE" }),
				"Could not delete the edge",
			);
		}),

	removeAll: authedProcedure.handler(async ({ context }) => {
		const { token, user } = requireSession(context);

		return upstream(
			authedApi(token)(`/api/edges/${user.id}/all`, { method: "DELETE" }),
			"Could not reset the edges",
		);
	}),

	upload: authedProcedure
		.input(z.custom<Edge[]>())
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			return upstream(
				authedApi(token)("/api/edges/upload", {
					method: "POST",
					body: input,
				}),
				"Could not upload edges",
			);
		}),
};
