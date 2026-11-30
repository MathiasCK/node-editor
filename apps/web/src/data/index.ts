import { init, RPCError } from "@mrpc/core";
import type { Session } from "~/lib/session";

type Context = { session: Session | null };

const base = init<Context>();

export const publicProcedure = base;

export const authedProcedure = base.use(({ context, next }) => {
	if (!context.session) throw new RPCError("UNAUTHORIZED");

	return next();
});

export const adminProcedure = authedProcedure.use(({ context, next }) => {
	if (context.session?.user.role !== "admin") throw new RPCError("FORBIDDEN");

	return next();
});

export const requireSession = (context: Context) => {
	if (!context.session) throw new RPCError("UNAUTHORIZED");

	return context.session;
};
