"use client";

import { useEffect, useMemo } from "react";
import {
	Background,
	type Edge,
	type EdgeTypes,
	type Node,
	type NodeTypes,
} from "reactflow";

import "reactflow/dist/style.css";
import { useTheme } from "next-themes";
import { ThemeProvider } from "styled-components";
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
import {
	ControlsStyled,
	darkTheme,
	lightTheme,
	MiniMapStyled,
	ReactFlowStyled,
} from "~/features/graph/components/styled";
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

	const { resolvedTheme } = useTheme();
	const { nodes, setNodes, onNodesChange, edges, setEdges, onEdgesChange } =
		useGraph();

	useEffect(() => {
		setNodes(initialNodes);
		setEdges(initialEdges);
	}, [initialNodes, initialEdges, setNodes, setEdges]);

	return (
		<ThemeProvider theme={resolvedTheme === "light" ? lightTheme : darkTheme}>
			<ReactFlowStyled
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
				<ControlsStyled />
				<MiniMapStyled />
				<Background gap={12} size={1} />
			</ReactFlowStyled>
		</ThemeProvider>
	);
};

export const NodeGraphSkeleton = () => (
	<div className="h-screen w-screen p-4">
		<Skeleton className="h-full w-full" />
	</div>
);
