import { Suspense } from "react";
import { rpc } from "#rpc";
import {
	UsersManager,
	UsersManagerSkeleton,
} from "~/features/users/components/users-manager";
import { seo } from "~/lib/seo";

export const generateDashboardPageMetadata = () =>
	seo.buildMetadata({ title: "Users", locale: "en", pathname: "/dashboard" });

export const DashboardPageSkeleton = () => <UsersManagerSkeleton />;

const UnsuspendedDashboardPage = async () => {
	const users = await rpc.auth.users();

	return <UsersManager users={users} />;
};

export const DashboardPage: typeof UnsuspendedDashboardPage = async () => (
	<Suspense fallback={<DashboardPageSkeleton />}>
		<UnsuspendedDashboardPage />
	</Suspense>
);
