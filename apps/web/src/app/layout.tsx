import "~/app/globals.css";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import { Providers } from "~/app/providers";

export const metadata: Metadata = {
	title: {
		default: "Node Editor",
		template: "%s · Node Editor",
	},
	description: "Create, connect and manage nodes and the edges between them.",
};

const RootLayout = ({ children }: LayoutProps<"/">) => {
	return (
		<html lang="en" suppressHydrationWarning>
			<body>
				<Providers>{children}</Providers>
				<Toaster richColors position="top-center" />
			</body>
		</html>
	);
};

export default RootLayout;
