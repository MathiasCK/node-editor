"use client";

import { atom, useAtom, useAtomValue } from "jotai";
import {
	applyEdgeChanges,
	applyNodeChanges,
	type Edge,
	type EdgeChange,
	type Node,
	type NodeChange,
} from "reactflow";
import { store } from "~/lib/store";

export const nodesAtom = atom<Node[]>([]);

export const edgesAtom = atom<Edge[]>([]);

export const getNodes = () => store.get(nodesAtom);

export const getEdges = () => store.get(edgesAtom);

export const setNodes = (nodes: Node[]) => store.set(nodesAtom, nodes);

export const setEdges = (edges: Edge[]) => store.set(edgesAtom, edges);

export const useNodes = () => useAtomValue(nodesAtom);

export const useGraph = () => {
	const [nodes, setNodesState] = useAtom(nodesAtom);
	const [edges, setEdgesState] = useAtom(edgesAtom);

	return {
		nodes,
		edges,
		setNodes: setNodesState,
		setEdges: setEdgesState,
		onNodesChange: (changes: NodeChange[]) =>
			setNodesState(applyNodeChanges(changes, nodes)),
		onEdgesChange: (changes: EdgeChange[]) =>
			setEdgesState(applyEdgeChanges(changes, edges)),
	};
};
