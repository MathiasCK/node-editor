"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { rpc } from "#rpc";

export const useUpdateOwnPassword = () =>
	useMutation({
		mutationFn: (password: string) => rpc.auth.updateOwnPassword({ password }),
		onSuccess: () => toast.success("Password updated"),
		onError: () => toast.error("Could not update the password"),
	});
