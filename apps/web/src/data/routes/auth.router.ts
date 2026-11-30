import { tryCatch } from "@mckio/utils";
import { RPCError } from "@mrpc/core";
import { FetchError } from "ofetch";
import { z } from "zod";
import {
	adminProcedure,
	authedProcedure,
	publicProcedure,
	requireSession,
} from "~/data";
import { api, authedApi } from "~/lib/api";
import { clearSession, type SessionUser, setSession } from "~/lib/session";

const roleSchema = z.enum(["admin", "user"]);

const credentialsSchema = z.object({
	username: z.string().min(2, "Username must contain at least 2 character(s)"),
	password: z.string().min(2, "Password must contain at least 2 character(s)"),
});

interface LoginResponse {
	token: string;
	user: SessionUser;
}

const isFetchError = (error: unknown): error is FetchError =>
	error instanceof FetchError;

export const authRouter = {
	login: publicProcedure.input(credentialsSchema).handler(async ({ input }) => {
		const [data, error] = await tryCatch(
			api<LoginResponse>("/api/auth/login", {
				method: "POST",
				body: input,
			}),
		);

		if (error) {
			const status = isFetchError(error) ? error.response?.status : undefined;

			if (status === 400 || status === 401) {
				throw new RPCError("UNAUTHORIZED", { message: "Invalid credentials" });
			}

			throw new RPCError("INTERNAL_SERVER_ERROR", {
				message: "Could not reach the API",
			});
		}

		if (!data?.token) {
			throw new RPCError("UNAUTHORIZED", { message: "Invalid credentials" });
		}

		await setSession(data.token);

		return data.user;
	}),

	logout: authedProcedure.handler(async () => {
		await clearSession();

		return { ok: true };
	}),

	me: authedProcedure.handler(({ context }) => requireSession(context).user),

	users: adminProcedure.handler(async ({ context }) => {
		const { token } = requireSession(context);

		const [users, error] = await tryCatch(
			authedApi(token)<SessionUser[]>("/api/auth/users"),
		);

		if (error) {
			throw new RPCError("INTERNAL_SERVER_ERROR", {
				message: "Could not load users",
			});
		}

		return users;
	}),

	register: adminProcedure
		.input(credentialsSchema.extend({ role: roleSchema }))
		.handler(async ({ context, input }) => {
			const { token } = requireSession(context);

			const [, error] = await tryCatch(
				authedApi(token)("/api/auth/register", {
					method: "POST",
					body: input,
				}),
			);

			if (error) {
				throw new RPCError("BAD_REQUEST", {
					message: "Could not register the user",
				});
			}

			return { ok: true };
		}),

	removeUser: adminProcedure
		.input(z.object({ id: z.string().min(1) }))
		.handler(async ({ context, input: { id } }) => {
			const { token } = requireSession(context);

			const [, error] = await tryCatch(
				authedApi(token)(`/api/auth/users/${id}`, { method: "DELETE" }),
			);

			if (error) {
				throw new RPCError("INTERNAL_SERVER_ERROR", {
					message: "Could not delete the user",
				});
			}

			return { ok: true };
		}),

	updateOwnPassword: authedProcedure
		.input(z.object({ password: z.string().min(2) }))
		.handler(async ({ context, input: { password } }) => {
			const { token } = requireSession(context);

			const [, error] = await tryCatch(
				authedApi(token)("/api/auth/me/password", {
					method: "PUT",
					body: { password },
				}),
			);

			if (error) {
				throw new RPCError("INTERNAL_SERVER_ERROR", {
					message: "Could not update the password",
				});
			}

			return { ok: true };
		}),

	updatePassword: adminProcedure
		.input(z.object({ id: z.string().min(1), password: z.string().min(2) }))
		.handler(async ({ context, input: { id, password } }) => {
			const { token } = requireSession(context);

			const [, error] = await tryCatch(
				authedApi(token)(`/api/auth/users/${id}/password`, {
					method: "PUT",
					body: { password },
				}),
			);

			if (error) {
				throw new RPCError("INTERNAL_SERVER_ERROR", {
					message: "Could not update the password",
				});
			}

			return { ok: true };
		}),

	updateRole: adminProcedure
		.input(z.object({ id: z.string().min(1), role: roleSchema }))
		.handler(async ({ context, input: { id, role } }) => {
			const { token } = requireSession(context);

			const [, error] = await tryCatch(
				authedApi(token)(`/api/auth/users/${id}/role`, {
					method: "PUT",
					body: { role },
				}),
			);

			if (error) {
				throw new RPCError("INTERNAL_SERVER_ERROR", {
					message: "Could not update the role",
				});
			}

			return { ok: true };
		}),
};
