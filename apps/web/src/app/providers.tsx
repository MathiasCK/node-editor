"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "jotai";
import { useHydrateAtoms } from "jotai/utils";
import { ThemeProvider } from "next-themes";
import { type PropsWithChildren, useState } from "react";
import { sessionUserAtom } from "~/hooks/useSessionUser";
import type { SessionUser } from "~/lib/session";
import { store } from "~/lib/store";

const HydrateSession = ({
	user,
	children,
}: PropsWithChildren<{ user: SessionUser | null }>) => {
	useHydrateAtoms([[sessionUserAtom, user]], { store });

	return children;
};

export interface ProvidersProps {
	user: SessionUser | null;
}

export const Providers = ({
	user,
	children,
}: PropsWithChildren<ProvidersProps>) => {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: { staleTime: 30_000, refetchOnWindowFocus: false },
				},
			}),
	);

	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
				<Provider store={store}>
					<HydrateSession user={user}>{children}</HydrateSession>
				</Provider>
			</ThemeProvider>
		</QueryClientProvider>
	);
};
