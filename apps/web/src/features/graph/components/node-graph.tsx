"use client";

import { useEffect, useMemo } from "react";
import ReactFlow, {
	Background,
	Controls,
	type Edge,
	type EdgeTypes,
	MiniMap,
	type Node,
	type NodeTypes,
} from "reactflow";

import "reactflow/dist/style.css";
import { Skeleton } from "~/components/ui/skeleton";
import { updateNode } from "~/features/graph/actions/nodes";
import {
	Connected,
	Fulfilled,
	Part,
	Transfer,
} from "~/features/graph/components/edges";
import { Block, Connector, Terminal } from "~/features/graph/components/nodes";
import { SelectConnection } from "~/features/graph/components/select-connection";
import { Sidebar } from "~/features/graph/components/sidebar";
import { useGraph } from "~/features/graph/hooks";
import { onConnect } from "~/features/graph/utils/edges";

export interface NodeGraphProps {
	initialNodes: Node[];
	initialEdges: Edge[];
}

export const NodeGraph = ({ initialNodes, initialEdges }: NodeGraphProps) => {
	const nodeTypes = useMemo(
		() => ({ block: Block, connector: Connector, terminal: Terminal }),
		[],
	);

	const edgeTypes = useMemo(
		() => ({
			part: Part,
			connected: Connected,
			fulfilled: Fulfilled,
			transfer: Transfer,
		}),
		[],
	);

	const { nodes, setNodes, onNodesChange, edges, setEdges, onEdgesChange } =
		useGraph();

	useEffect(() => {
		setNodes(initialNodes);
		setEdges(initialEdges);
	}, [initialNodes, initialEdges, setNodes, setEdges]);

	return (
		<main className="h-screen w-screen">
			<ReactFlow
				nodes={nodes}
				edges={edges}
				onNodesChange={onNodesChange}
				onEdgesChange={onEdgesChange}
				onConnect={onConnect}
				nodeTypes={nodeTypes as unknown as NodeTypes}
				edgeTypes={edgeTypes as unknown as EdgeTypes}
				onNodeDragStop={(_, node) => updateNode(node.id)}
			>
				<Sidebar />
				<SelectConnection />
				<Controls />
				<MiniMap />
				<Background gap={12} size={1} />
			</ReactFlow>
		</main>
	);
};

export const NodeGraphSkeleton = () => (
	<div className="h-screen w-screen p-4">
		<Skeleton className="h-full w-full" />
	</div>
);
