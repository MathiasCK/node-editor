import { init, RPCError } from "@mrpc/core";
import type { Session } from "~/lib/session";

type Context = { session: Session | null };

const base = init<Context>();

/** Only `POST /api/auth/login` is reachable without a token. */
export const publicProcedure = base;

/**
 * Every endpoint on the .NET side but `POST /api/auth/login` carries
 * `[Authorize]`, so the guard is the floor here rather than an opt-in — an
 * unguarded procedure would just be a 401 with extra steps.
 */
export const authedProcedure = base.use(({ context, next }) => {
	if (!context.session) throw new RPCError("UNAUTHORIZED");

	return next();
});

/** Mirrors `[Authorize(Roles = "admin")]` on the API's user-management routes. */
export const adminProcedure = authedProcedure.use(({ context, next }) => {
	if (context.session?.user.role !== "admin") throw new RPCError("FORBIDDEN");

	return next();
});

/**
 * Middleware guards but can't narrow the context, so a handler that needs the
 * token or the user id asks for it here.
 */
export const requireSession = (context: Context) => {
	if (!context.session) throw new RPCError("UNAUTHORIZED");

	return context.session;
};
