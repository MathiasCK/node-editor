"use client";

import { useEffect, useMemo } from "react";
import {
	Background,
	type Edge,
	type EdgeTypes,
	type Node,
	type NodeTypes,
} from "reactflow";
import { shallow } from "zustand/shallow";

import "reactflow/dist/style.css";
import { ThemeProvider } from "styled-components";
import { Connected, Fulfilled, Part, Transfer } from "~/components/Edges";
import { Block, Connector, Terminal } from "~/components/Nodes";
import { SelectConnection, Sidebar } from "~/components/ui";
import { Skeleton } from "~/components/ui/skeleton";
import {
	ControlsStyled,
	darkTheme,
	lightTheme,
	MiniMapStyled,
	ReactFlowStyled,
} from "~/components/ui/styled";
import { storeSelector, useStore, useTheme } from "~/hooks";
import { updateNode } from "~/lib/graph/nodes";
import { onConnect } from "~/lib/utils/edges";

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

	const { theme } = useTheme();
	const { nodes, setNodes, onNodesChange, edges, setEdges, onEdgesChange } =
		useStore(storeSelector, shallow);

	useEffect(() => {
		setNodes(initialNodes);
		setEdges(initialEdges);
	}, [initialNodes, initialEdges, setNodes, setEdges]);

	return (
		<ThemeProvider theme={theme === "light" ? lightTheme : darkTheme}>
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
