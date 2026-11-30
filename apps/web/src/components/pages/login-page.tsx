import { LoginForm } from "~/features/auth/components/login-form";
import { seo } from "~/lib/seo";

export const generateLoginPageMetadata = () =>
	seo.buildMetadata({ title: "Sign in", locale: "en", pathname: "/login" });

export const LoginPage = () => <LoginForm />;
