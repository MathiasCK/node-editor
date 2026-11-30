/* eslint-disable react-refresh/only-export-components */

import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import {
	useDeleteUser,
	useUpdatePassword,
	useUpdateUserRole,
} from "~/features/users/hooks/useUsers";
import type { Role, SessionUser } from "~/lib/session";
import { cn } from "~/lib/utils";

const formSchema = z
	.object({
		password: z
			.string()
			.min(5, "Password must contain at least 5 character(s)")
			.max(50, "Password can't be longer than 50 characters"),
		repeatPassword: z
			.string()
			.min(5, "Password must contain at least 5 character(s)")
			.max(50, "Password can't be longer than 50 characters"),
	})
	.superRefine((data, ctx) => {
		if (data.password !== data.repeatPassword) {
			ctx.addIssue({
				path: ["repeatPassword"],
				message: "Passwords do not match",
				code: "custom",
			});
		}
	});

export interface RoleCellProps {
	role: string;
	id: string;
	username: string;
}

const RoleCell = ({ role, id, username }: RoleCellProps) => {
	const { mutate: updateRole } = useUpdateUserRole();

	return (
		<Select
			disabled={username === "admin"}
			value={role}
			onValueChange={(role) => updateRole({ id, role: role as Role })}
		>
			<SelectTrigger>
				<SelectValue placeholder={role} />
			</SelectTrigger>
			<SelectContent>
				<SelectGroup>
					<SelectItem value="user">User</SelectItem>
					<SelectItem value="admin">Admin</SelectItem>
				</SelectGroup>
			</SelectContent>
		</Select>
	);
};

export interface UserActionsProps {
	username: string;
	id: string;
}

const UserActions = ({ username, id }: UserActionsProps) => {
	const [dialogOpen, setDialogOpen] = useState<boolean>(false);
	const { mutate: deleteUser } = useDeleteUser();
	return (
		<Dialog
			open={dialogOpen}
			onOpenChange={(e) => {
				if (!e) setDialogOpen(false);
			}}
		>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						variant="ghost"
						className="h-8 w-8 p-0 focus-visible:ring-0 focus-visible:ring-offset-0"
					>
						<span className="sr-only">Open menu</span>
						<MoreHorizontal className="h-4 w-4" />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="start">
					<DropdownMenuItem
						className={cn("", {
							hidden: username === "admin",
						})}
						onClick={() => deleteUser(id)}
					>
						Delete user
					</DropdownMenuItem>
					<DropdownMenuItem>
						<DialogTrigger onClick={() => setDialogOpen(true)}>
							Update password
						</DialogTrigger>
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<UpdatePassword id={id} setDialogOpen={setDialogOpen} />
		</Dialog>
	);
};

const UpdatePassword = ({
	id,
	setDialogOpen,
}: {
	id: string;
	setDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
	const { mutate: updatePassword } = useUpdatePassword();
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			password: "",
			repeatPassword: "",
		},
	});

	const handleSubmit = (values: z.infer<typeof formSchema>) => {
		updatePassword(
			{ id, password: values.password },
			{
				onSuccess: () => {
					form.reset();
					setDialogOpen(false);
				},
			},
		);
	};

	return (
		<DialogContent>
			<DialogHeader>
				<DialogTitle>Set new password for user</DialogTitle>
			</DialogHeader>
			<Form {...form}>
				<form onSubmit={form.handleSubmit(handleSubmit)}>
					<FormField
						control={form.control}
						name="password"
						render={({ field }) => (
							<FormItem>
								<FormLabel>New password</FormLabel>
								<FormControl>
									<Input type="password" placeholder="password" {...field} />
								</FormControl>
								<FormMessage className="text-red-500" />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="repeatPassword"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Repeat password</FormLabel>
								<FormControl>
									<Input type="password" placeholder="password" {...field} />
								</FormControl>
								<FormMessage className="text-red-500" />
							</FormItem>
						)}
					/>
					<div className="mt-6 flex justify-center">
						<Button type="submit">Update password</Button>
					</div>
				</form>
			</Form>
		</DialogContent>
	);
};

export const columns: ColumnDef<SessionUser>[] = [
	{
		accessorKey: "id",
		header: "Id",
	},
	{
		accessorKey: "username",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Username
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
	},
	{
		accessorKey: "role",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Role
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
		cell: ({ row, getValue }) => (
			<RoleCell
				role={getValue() as string}
				id={row.original.id}
				username={row.original.username}
			/>
		),
	},
	{
		id: "actions",
		header: "Actions",
		cell: ({ row }) => {
			const { id, username } = row.original;
			return <UserActions id={id} username={username} />;
		},
	},
];
