"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { rpc } from "#rpc";
import type { Role } from "~/lib/session";

export const useRegisterUser = () => {
	const router = useRouter();

	return useMutation({
		mutationFn: (input: { username: string; password: string; role: Role }) =>
			rpc.auth.register(input),
		onSuccess: (_, { username }) => {
			router.refresh();
			toast.success(`User ${username} registered successfully`);
		},
		onError: () => toast.error("Could not register the user"),
	});
};

export const useDeleteUser = () => {
	const router = useRouter();

	return useMutation({
		mutationFn: (id: string) => rpc.auth.removeUser({ id }),
		onSuccess: () => {
			router.refresh();
			toast.success("User deleted successfully");
		},
		onError: () => toast.error("Could not delete the user"),
	});
};

export const useUpdatePassword = () => {
	const router = useRouter();

	return useMutation({
		mutationFn: (input: { id: string; password: string }) =>
			rpc.auth.updatePassword(input),
		onSuccess: () => {
			router.refresh();
			toast.success("Password updated successfully");
		},
		onError: () => toast.error("Could not update the password"),
	});
};

export const useUpdateUserRole = () => {
	const router = useRouter();

	return useMutation({
		mutationFn: (input: { id: string; role: Role }) =>
			rpc.auth.updateRole(input),
		onSuccess: () => {
			router.refresh();
			toast.success("Role updated successfully");
		},
		onError: () => toast.error("Could not update the role"),
	});
};
