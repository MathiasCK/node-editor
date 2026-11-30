"use client";

import { tryCatch } from "@mckio/utils";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { rpc } from "#rpc";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "~/components/ui/tooltip";

const LogoutConfirm = () => {
	const router = useRouter();

	const handleLogout = async () => {
		const [, error] = await tryCatch(rpc.auth.logout());

		if (error) return toast.error("Could not log out");

		router.replace("/login");
		router.refresh();
	};

	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<div className="flex items-center justify-center rounded-sm p-3 hover:bg-muted">
					<LogOut className="size-4 hover:cursor-pointer" />
					<span className="sr-only">Log out</span>
				</div>
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
					<AlertDialogDescription>
						All unsaved changes will be lost.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction onClick={handleLogout}>Continue</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};

const Logout = () => (
	<TooltipProvider>
		<Tooltip>
			<TooltipTrigger>
				<LogoutConfirm />
			</TooltipTrigger>
			<TooltipContent>
				<p className="text-gray-500 text-xs dark:text-gray-400">Log out</p>
			</TooltipContent>
		</Tooltip>
	</TooltipProvider>
);

export default Logout;
