import {
	applyEdgeChanges,
	applyNodeChanges,
	type Edge,
	type EdgeChange,
	type Node,
	type NodeChange,
	type OnEdgesChange,
	type OnNodesChange,
} from "reactflow";
import { createJSONStorage, persist } from "zustand/middleware";
import { createWithEqualityFn as create } from "zustand/traditional";

type RFState = {
	nodes: Node[];
	edges: Edge[];
	onNodesChange: OnNodesChange;
	onEdgesChange: OnEdgesChange;
	setNodes: (nodes: Node[]) => void;
	setEdges: (edges: Edge[]) => void;
};

export const useStore = create<RFState>(
	// @ts-expect-error
	persist(
		(set, get) => ({
			nodes: [],
			edges: [],
			onNodesChange: (changes: NodeChange[]) => {
				set({
					nodes: applyNodeChanges(changes, get().nodes),
				});
			},
			onEdgesChange: (changes: EdgeChange[]) => {
				set({
					edges: applyEdgeChanges(changes, get().edges),
				});
			},
			setNodes: (nodes: Node[]) => {
				set({ nodes });
			},
			setEdges: (edges: Edge[]) => {
				set({ edges });
			},
		}),
		{
			name: "store-storage",
			storage: createJSONStorage(() => localStorage),
		},
	),
);

export const storeSelector = (state: RFState) => ({
	nodes: state.nodes,
	edges: state.edges,
	onNodesChange: state.onNodesChange,
	onEdgesChange: state.onEdgesChange,
	setNodes: state.setNodes,
	setEdges: state.setEdges,
});
