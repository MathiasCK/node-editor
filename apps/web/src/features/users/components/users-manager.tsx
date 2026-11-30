"use client";

import { Separator } from "~/components/ui/separator";
import { Skeleton } from "~/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { columns } from "~/features/users/components/columns";
import { DataTable } from "~/features/users/components/data-table";
import { Register } from "~/features/users/components/register";
import type { SessionUser } from "~/lib/session";

export interface UsersManagerProps {
	users: SessionUser[];
}

export const UsersManager = ({ users }: UsersManagerProps) => (
	<Tabs
		defaultValue="manage"
		className="mt-14 flex w-screen flex-col items-center justify-start"
	>
		<TabsList className="grid w-[300px] grid-cols-3 bg-transparent">
			<TabsTrigger value="manage">Manage users</TabsTrigger>
			<Separator orientation="vertical" className="mx-auto" />
			<TabsTrigger value="register">Register user</TabsTrigger>
		</TabsList>
		<TabsContent value="manage">
			<div className="mt-4">
				<DataTable columns={columns} data={users} />
			</div>
		</TabsContent>
		<TabsContent value="register" className="h-full">
			<Register />
		</TabsContent>
	</Tabs>
);

export const UsersManagerSkeleton = () => (
	<div className="mt-14 flex w-screen flex-col items-center justify-start gap-4">
		<Skeleton className="h-10 w-[300px]" />
		<Skeleton className="h-64 w-[600px] max-w-[90vw]" />
	</div>
);
