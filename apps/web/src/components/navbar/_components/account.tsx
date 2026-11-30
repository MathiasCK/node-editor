"use client";

import { User } from "lucide-react";
import Link from "next/link";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "~/components/ui/tooltip";

export const Account = () => (
	<TooltipProvider>
		<Tooltip>
			<TooltipTrigger asChild>
				<Link
					href="/settings"
					className="flex items-center justify-center rounded-sm p-3 hover:bg-muted"
				>
					<User className="size-4 hover:cursor-pointer" />
					<span className="sr-only">Account settings</span>
				</Link>
			</TooltipTrigger>
			<TooltipContent>
				<p className="text-gray-500 text-xs dark:text-gray-400">
					Account settings
				</p>
			</TooltipContent>
		</Tooltip>
	</TooltipProvider>
);
