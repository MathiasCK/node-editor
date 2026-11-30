"use client";

import { atom, useAtom } from "jotai";
import { store } from "~/lib/store";
import type { CustomEdgeProps, CustomNodeProps } from "~/lib/types";

export interface Sidebar {
	open: boolean;
	currentNode?: CustomNodeProps;
	currentEdge?: CustomEdgeProps;
}

const sidebarAtom = atom<Sidebar>({ open: false });

const isEdgeProps = (
	data: CustomNodeProps | CustomEdgeProps,
): data is CustomEdgeProps =>
	"sourceHandleId" in data && "targetHandleId" in data;

export const openSidebar = (data: CustomNodeProps | CustomEdgeProps) =>
	store.set(
		sidebarAtom,
		isEdgeProps(data)
			? { open: true, currentEdge: data }
			: { open: true, currentNode: data },
	);

export const closeSidebar = () => store.set(sidebarAtom, { open: false });

export const useSidebar = () => {
	const [sidebar, setSidebar] = useAtom(sidebarAtom);

	return {
		sidebar,
		openSidebar: (data: CustomNodeProps | CustomEdgeProps) =>
			setSidebar(
				isEdgeProps(data)
					? { open: true, currentEdge: data }
					: { open: true, currentNode: data },
			),
		closeSidebar: () => setSidebar({ open: false }),
	};
};
