import { seo } from "~/lib/seo";

export const generateMetadata = () =>
	seo.buildMetadata({ title: "Sign in", locale: "en", pathname: "/login" });

export { LoginPage as default } from "~/components/pages/login-page";
