import "~/app/globals.css";
import { Toaster } from "sonner";
import { Providers } from "~/app/providers";
import { Navbar } from "~/components/navbar/navbar";
import { getSession } from "~/lib/session";

const RootLayout = async ({ children }: LayoutProps<"/">) => {
	const session = await getSession();

	return (
		<html lang="en" suppressHydrationWarning>
			<body>
				<Providers user={session?.user ?? null}>
					<Navbar user={session?.user} />
					{children}
				</Providers>
				<Toaster richColors position="top-center" />
			</body>
		</html>
	);
};

export default RootLayout;
