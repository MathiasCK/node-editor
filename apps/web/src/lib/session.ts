import { tryCatch } from "@mckio/utils";
import { cookies } from "next/headers";
import { z } from "zod";

const SESSION_COOKIE = "node-editor-session";

const MAX_AGE = 60 * 60 * 24 * 7;

export type Role = "admin" | "user";

export interface SessionUser {
	id: string;
	username: string;
	role: Role;
}

export interface Session {
	token: string;
	user: SessionUser;
}

const claimsSchema = z.object({
	id: z.string().min(1),
	username: z.string().min(1),
	role: z.enum(["admin", "user"]).catch("user"),
});

const readClaims = async (token: string) => {
	const payload = token.split(".")[1];

	if (!payload) return null;

	const [claims, error] = await tryCatch(() =>
		claimsSchema.parse(
			JSON.parse(Buffer.from(payload, "base64url").toString()),
		),
	);

	return error ? null : claims;
};

export const getSession = async () => {
	const token = (await cookies()).get(SESSION_COOKIE)?.value;

	if (!token) return null;

	const user = await readClaims(token);

	return user ? { token, user } : null;
};

export const setSession = async (token: string) => {
	(await cookies()).set(SESSION_COOKIE, token, {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		path: "/",
		maxAge: MAX_AGE,
	});
};

export const clearSession = async () => {
	(await cookies()).delete(SESSION_COOKIE);
};
