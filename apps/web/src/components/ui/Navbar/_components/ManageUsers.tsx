"use client";

import { Users } from "lucide-react";
import Link from "next/link";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "~/components/ui/tooltip";

const ManageUsers = () => (
	<TooltipProvider>
		<Tooltip>
			<TooltipTrigger asChild>
				<Link
					href="/dashboard"
					className="flex items-center justify-center rounded-sm p-3 hover:bg-muted"
				>
					<Users className="size-4 hover:cursor-pointer" />
					<span className="sr-only">Manage users</span>
				</Link>
			</TooltipTrigger>
			<TooltipContent>
				<p className="text-gray-500 text-xs dark:text-gray-400">Manage users</p>
			</TooltipContent>
		</Tooltip>
	</TooltipProvider>
);

export default ManageUsers;
