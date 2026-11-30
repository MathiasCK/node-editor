"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
} from "~/components/ui/navigation-menu";
import { useNodes } from "~/features/graph/hooks";
import { addNode } from "~/features/graph/utils/nodes";
import type { SessionUser } from "~/lib/session";
import { type AspectType, type NavItem, NodeType } from "~/lib/types";
import { cn } from "~/lib/utils";
import {
	Account,
	DownloadNodes,
	Logout,
	ManageUsers,
	Reset,
	ThemeToggle,
	UploadFiles,
} from "./_components";

const navItems: NavItem[] = [
	{
		title: "Function",
		subtitle: "Add new function to editor",
		children: [
			{
				title: "Block",
				description:
					"Any entity at any abstraction level. Abstraction mechanism",
				nodeType: NodeType.Block,
			},
			{
				title: "Connector",
				description:
					"Block connection. Abstracted block with infinitesimal boundary",
				nodeType: NodeType.Connector,
			},
			{
				title: "Terminal",
				description: "Block port. Point where medium passes the block boundary",
				nodeType: NodeType.Terminal,
			},
		],
	},
	{
		title: "Product",
		subtitle: "Add new product to editor",
		children: [
			{
				title: "Block",
				description:
					"Any entity at any abstraction level. Abstraction mechanism",
				nodeType: NodeType.Block,
			},
			{
				title: "Connector",
				description:
					"Block connection. Abstracted block with infinitesimal boundary",
				nodeType: NodeType.Connector,
			},
			{
				title: "Terminal",
				description: "Block port. Point where medium passes the block boundary",
				nodeType: NodeType.Terminal,
			},
		],
	},
	{
		title: "Location",
		subtitle: "Add new location to editor",
		children: [
			{
				title: "Block",
				description:
					"Any entity at any abstraction level. Abstraction mechanism",
				nodeType: NodeType.Block,
			},
			{
				title: "Connector",
				description:
					"Block connection. Abstracted block with infinitesimal boundary",
				nodeType: NodeType.Connector,
			},
			{
				title: "Terminal",
				description: "Block port. Point where medium passes the block boundary",
				nodeType: NodeType.Terminal,
			},
		],
	},
	{
		title: "Empty",
		subtitle: "Add empty node to editor",
		children: [
			{
				title: "Block",
				description:
					"Any entity at any abstraction level. Abstraction mechanism",
				nodeType: NodeType.Block,
			},
			{
				title: "Connector",
				description:
					"Block connection. Abstracted block with infinitesimal boundary",
				nodeType: NodeType.Connector,
			},
			{
				title: "Terminal",
				description: "Block port. Point where medium passes the block boundary",
				nodeType: NodeType.Terminal,
			},
		],
	},
];

export interface NavbarProps {
	user?: SessionUser;
}

export const Navbar = ({ user }: NavbarProps) => {
	const nodes = useNodes();
	const { resolvedTheme } = useTheme();
	const pathname = usePathname();
	const isGraph = pathname === "/";
	const isLogin = pathname === "/login";

	return (
		<NavigationMenu className="fixed inset-x-0 top-0 z-30 h-12 border-b bg-white dark:bg-navbar-dark">
			<div className="flex w-full items-center justify-between ">
				<div className="flex items-center ">
					<Link href="/" className="cursor-pointer">
						<Image
							src={`/logo-${resolvedTheme ?? "dark"}.png`}
							alt="Node Editor"
							width={56}
							height={56}
							className="h-14 w-auto p-4"
							priority
						/>
					</Link>
					{isGraph && (
						<NavigationMenuList>
							{navItems.map((node) => (
								<NavigationMenuItem key={node.title}>
									<NavigationMenuTrigger>{node.title}</NavigationMenuTrigger>
									<NavigationMenuContent>
										<h1 className="p-4 text-muted-foreground">
											{node.subtitle}
										</h1>
										<ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
											{node.children.map((component) => (
												<ListItem
													key={component.title}
													title={component.title}
													onClick={() =>
														addNode(
															node.title.toLowerCase() as AspectType,
															component.nodeType,
														)
													}
												>
													{component.description}
												</ListItem>
											))}
										</ul>
									</NavigationMenuContent>
								</NavigationMenuItem>
							))}
						</NavigationMenuList>
					)}
				</div>
				<div className="flex items-center justify-center">
					{!isLogin && user?.role === "admin" && <ManageUsers />}
					{!isLogin && <Account />}
					{isGraph && nodes.length > 0 && (
						<>
							<Reset />
							<DownloadNodes />
						</>
					)}
					{isGraph && <UploadFiles />}
					<ThemeToggle />
					{!isLogin && <Logout />}
				</div>
			</div>
		</NavigationMenu>
	);
};

const ListItem = React.forwardRef<
	React.ElementRef<"a">,
	React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, ...props }, ref) => {
	return (
		<li>
			<NavigationMenuLink asChild>
				<a
					ref={ref}
					className={cn(
						"block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
						className,
					)}
					{...props}
				>
					<div className="text-sm font-medium leading-none">{title}</div>
					<p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
						{children}
					</p>
				</a>
			</NavigationMenuLink>
		</li>
	);
});
ListItem.displayName = "ListItem";
