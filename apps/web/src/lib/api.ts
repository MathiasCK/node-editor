import { ofetch } from "ofetch";
import { env } from "~/lib/env";

/**
 * The only place that knows `@node-editor/api` exists. Everything above this
 * goes through the mrpc routers in `~/data/routes`, so swapping the backend
 * means rewriting these calls and nothing else.
 */
export const api = ofetch.create({
	baseURL: env.API_URL,
	retry: 0,
});

/** The .NET API authorizes every route but `POST /api/auth/login` with a bearer token. */
export const authedApi = (token: string) =>
	api.create({ headers: { Authorization: `Bearer ${token}` } });
