import { Suspense } from "react";
import {
	AccountSettings,
	AccountSettingsSkeleton,
} from "~/features/settings/components/account-settings";
import { seo } from "~/lib/seo";
import { getSession } from "~/lib/session";

export const generateSettingsPageMetadata = () =>
	seo.buildMetadata({ title: "Settings", locale: "en", pathname: "/settings" });

export const SettingsPageSkeleton = () => (
	<main className="flex w-screen flex-col items-center justify-start pt-14">
		<AccountSettingsSkeleton />
	</main>
);

const UnsuspendedSettingsPage = async () => {
	const session = await getSession();

	if (!session) return null;

	return (
		<main className="flex w-screen flex-col items-center justify-start pt-14">
			<AccountSettings user={session.user} />
		</main>
	);
};

export const SettingsPage: typeof UnsuspendedSettingsPage = async () => (
	<Suspense fallback={<SettingsPageSkeleton />}>
		<UnsuspendedSettingsPage />
	</Suspense>
);
