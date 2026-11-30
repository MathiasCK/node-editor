import { isRPCError } from "@mrpc/core";
import { toast } from "sonner";

export const reportFailure = (error: unknown, message: string) => {
	if (isRPCError(error) && error.code === "UNAUTHORIZED") {
		toast.error("Your session expired");
		window.location.href = "/login";

		return;
	}

	toast.error(message);
};
