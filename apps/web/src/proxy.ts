import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "node-editor-session";

const PUBLIC_ROUTES = ["/login"];

export const proxy = (request: NextRequest) => {
	const { pathname } = request.nextUrl;
	const hasSession = request.cookies.has(SESSION_COOKIE);
	const isPublic = PUBLIC_ROUTES.includes(pathname);

	if (!hasSession && !isPublic) {
		return NextResponse.redirect(new URL("/login", request.url));
	}

	if (hasSession && isPublic) {
		return NextResponse.redirect(new URL("/", request.url));
	}

	return NextResponse.next();
};

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
