"use client";

import { atom, useAtom } from "jotai";
import type { Connection, Edge } from "reactflow";
import { store } from "~/lib/store";
import type { EdgeType } from "~/lib/types";

const dialogOpenAtom = atom(false);

const blockConnectionAtom = atom(false);

const edgeTypeAtom = atom<EdgeType | null>(null);

const paramsAtom = atom<Edge | Connection | null>(null);

export const openConnectionDialog = (blockConnection: boolean) => {
	store.set(blockConnectionAtom, blockConnection);
	store.set(dialogOpenAtom, true);
};

export const setConnectionParams = (params: Edge | Connection | null) =>
	store.set(paramsAtom, params);

export const getConnectionEdgeType = () => store.get(edgeTypeAtom);

export const getConnectionParams = () => store.get(paramsAtom);

export const useConnection = () => {
	const [dialogOpen, setDialogOpen] = useAtom(dialogOpenAtom);
	const [blockConnection] = useAtom(blockConnectionAtom);
	const [edgeType, setEdgeType] = useAtom(edgeTypeAtom);
	const [params, setParams] = useAtom(paramsAtom);

	return {
		dialogOpen,
		blockConnection,
		edgeType,
		params,
		setEdgeType,
		setParams,
		openDialog: openConnectionDialog,
		closeDialog: () => setDialogOpen(false),
	};
};
