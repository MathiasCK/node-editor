import type { Edge, Node } from "reactflow";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { createNode, updateNode } from "~/features/graph/actions/nodes";
import { getNodes } from "~/features/graph/hooks";
import { sessionUserAtom } from "~/hooks/useSessionUser";
import { store } from "~/lib/store";
import {
	type AspectType,
	type CustomNodeProps,
	EdgeType,
	type NodeRelation,
	type NodeType,
	type RelationKeys,
	type RelationKeysWithChildren,
} from "~/lib/types";
import { isBlock, isTerminal } from ".";

export const handleNewNodeRelations = (newNodeRelations: NodeRelation[]) => {
	const nodes = getNodes();

	for (const relation of newNodeRelations) {
		const nodeToUpdate = nodes.find((node) => node.id === relation.nodeId);
		const index = nodes.findIndex((node) => node.id === relation.nodeId);

		if (!nodeToUpdate || index === -1) return;

		if (relation.relation) {
			Object.keys(relation.relation).forEach((keyToUpdate) => {
				nodeToUpdate.data[keyToUpdate] = relation.relation?.[keyToUpdate];
			});
		}

		if (relation.relations) {
			Object.keys(relation.relations).forEach((r) => {
				nodeToUpdate.data[r] = [
					...(nodeToUpdate.data[r] ?? []),
					relation.relations?.[r],
				];
			});
		}

		updateNode(nodeToUpdate.id);
	}
};

export const addNode = async (aspect: AspectType, type: NodeType) => {
	const nodes = getNodes();
	const user = store.get(sessionUserAtom);

	const labelNum =
		nodes.length === 0
			? "0"
			: nodes
					.reduce(
						(max, obj) =>
							Math.max(
								max,
								Number(obj.data.label.charAt(obj.data.label.length - 1)) + 1,
							),
						0,
					)
					.toString();

	const label =
		type === "block"
			? `Block${labelNum}`
			: type === "terminal"
				? `T${labelNum}`
				: `C${labelNum}`;

	const newNode: Node = {
		type,
		id: `${type}-${uuidv4()}`,
		position: {
			x: window.innerWidth / 2,
			y: window.innerHeight / 2,
		},
		data: {
			aspect,
			label,
			type,
			createdBy: user?.id,
		},
	};

	await createNode(newNode);
};
export const updateNodeRelations = async (
	currentEdge: Edge,
	nodeIdToDelete?: string,
) => {
	const nodes = getNodes();

	if (
		isTerminal(currentEdge.source ?? "") &&
		isTerminal(currentEdge.target ?? "")
	) {
		const sourceTerminal = nodes.find(
			(terminal) => terminal.id === currentEdge.source,
		);

		const targetTerminal = nodes.find(
			(terminal) => terminal.id === currentEdge.target,
		);

		if (!sourceTerminal || !targetTerminal) return;

		if (targetTerminal.id !== nodeIdToDelete) {
			targetTerminal.data.transferedBy = "";
			await updateNode(targetTerminal.id);
		}

		if (sourceTerminal.id !== nodeIdToDelete) {
			sourceTerminal.data.transfersTo = "";
			await updateNode(sourceTerminal.id);
		}

		return;
	}

	if (
		isTerminal(currentEdge.source ?? "") &&
		isBlock(currentEdge.target ?? "")
	) {
		const terminal = nodes.find((node) => node.id === currentEdge.source);
		const block = nodes.find((node) => node.id === currentEdge.target);

		if (!terminal || !block) return;

		if (terminal.id !== nodeIdToDelete) {
			terminal.data.terminalOf = "";
			await updateNode(terminal.id);
		}

		if (block.id !== nodeIdToDelete) {
			const filteredTerminals = block.data.terminals.filter(
				(t: { id: string }) => t.id !== terminal.id,
			);

			block.data.terminals = filteredTerminals.length ? filteredTerminals : [];
			await updateNode(block.id);
		}
		return;
	}

	if (
		isTerminal(currentEdge.target ?? "") &&
		isBlock(currentEdge.source ?? "")
	) {
		const terminal = nodes.find((node) => node.id === currentEdge.target);
		const block = nodes.find((node) => node.id === currentEdge.source);

		if (!terminal || !block) return;

		if (terminal.id !== nodeIdToDelete) {
			terminal.data.terminalOf = "";
			await updateNode(terminal.id);
		}

		if (block.id !== nodeIdToDelete) {
			const filteredTerminals = block.data.terminals.filter(
				(t: { id: string }) => t.id !== terminal.id,
			);
			block.data.terminals = filteredTerminals.length ? filteredTerminals : [];
			await updateNode(block.id);
		}
		return;
	}

	if (currentEdge.type === EdgeType.Connected) {
		const sourceNode = nodes.find((node) => node.id === currentEdge.source);
		const targetNode = nodes.find((node) => node.id === currentEdge.target);

		if (!sourceNode || !targetNode) return;

		if (sourceNode.id !== nodeIdToDelete) {
			const filteredConnectedTo = sourceNode.data.connectedTo.filter(
				(conn: { id: string }) => conn.id !== targetNode.id,
			);
			sourceNode.data.connectedTo =
				filteredConnectedTo.length > 0 ? filteredConnectedTo : [];
			await updateNode(sourceNode.id);
		}

		if (targetNode.id !== nodeIdToDelete) {
			const filteredConnectedBy = targetNode.data.connectedBy.filter(
				(conn: { id: string }) => conn.id !== sourceNode.id,
			);
			targetNode.data.connectedBy =
				filteredConnectedBy.length > 0 ? filteredConnectedBy : [];
			await updateNode(targetNode.id);
		}
		return;
	}

	if (currentEdge.type === EdgeType.Part) {
		const sourceNode = nodes.find((node) => node.id === currentEdge.source);
		const targetNode = nodes.find((node) => node.id === currentEdge.target);

		if (!sourceNode || !targetNode) return;

		if (targetNode.id !== nodeIdToDelete) {
			const filteredDirectParts = targetNode.data.directParts.filter(
				(part: { id: string }) => part.id !== currentEdge.source,
			);
			targetNode.data.directParts =
				filteredDirectParts.length > 0 ? filteredDirectParts : [];

			const filteredChildren = targetNode.data.children.filter(
				(child: { id: string }) => child.id !== currentEdge.source,
			);

			targetNode.data.children = filteredChildren.length
				? filteredChildren
				: [];

			await updateNode(targetNode.id);
		}

		if (sourceNode.id !== nodeIdToDelete) {
			sourceNode.data.directPartOf = "";
			sourceNode.data.parent = "void";
			await updateNode(sourceNode.id);
		}

		return;
	}

	if (currentEdge.type === EdgeType.Fulfilled) {
		const sourceNode = nodes.find((node) => node.id === currentEdge.source);
		const targetNode = nodes.find((node) => node.id === currentEdge.target);

		if (!sourceNode || !targetNode) return;

		if (targetNode.id !== nodeIdToDelete) {
			const filteredFulfills = targetNode.data.fulfills.filter(
				(node: { id: string }) => node.id !== currentEdge.source,
			);
			targetNode.data.fulfills =
				filteredFulfills.length > 0 ? filteredFulfills : [];

			await updateNode(targetNode.id);
		}

		if (sourceNode.id !== nodeIdToDelete) {
			const filteredFulfilledBy = sourceNode.data.fulfilledBy.filter(
				(node: { id: string }) => node.id !== currentEdge.target,
			);
			sourceNode.data.fulfilledBy =
				filteredFulfilledBy.length > 0 ? filteredFulfilledBy : [];

			await updateNode(sourceNode.id);
		}

		return;
	}
};

export const getNodeRelations = (
	currentNode: CustomNodeProps,
): RelationKeysWithChildren[] => {
	const transformableKeys: RelationKeys[] = [
		"connectedTo",
		"connectedBy",
		"directParts",
		"fulfilledBy",
		"terminals",
		"terminalOf",
		"directPartOf",
		"transfersTo",
		"transferedBy",
		"fulfills",
	];

	return transformableKeys.reduce(
		(acc: RelationKeysWithChildren[], key: RelationKeys) => {
			if (currentNode.data[key]) {
				let children: { id: string }[];

				if (typeof currentNode.data[key] === "string") {
					children = [{ id: currentNode.data[key] as string }];
				} else {
					children = currentNode.data[key] as { id: string }[];
				}

				acc.push({
					key,
					children,
				});
			}
			return acc;
		},
		[],
	);
};

export const updateNodeConnectionData = async (
	sourceNodeId: string,
	targetNodeId: string,
	oldConnection: EdgeType,
	newConnection: EdgeType,
): Promise<boolean> => {
	const nodes = getNodes();
	const targetNode = nodes.find((node) => node.id === targetNodeId);
	const sourceNode = nodes.find((node) => node.id === sourceNodeId);

	if (!sourceNode || !targetNode) {
		toast.error(
			"Could not find nodes to update connection data. Refresh page & try again.",
		);
		return false;
	}

	if (oldConnection === EdgeType.Part) {
		const filteredParts = targetNode.data.directParts.filter(
			(part: { id: string }) => part.id !== sourceNodeId,
		);

		targetNode.data.directParts = filteredParts.length > 0 ? filteredParts : [];
		sourceNode.data.directPartOf = "";
	} else if (oldConnection === EdgeType.Connected) {
		const filteredConnectedBy = targetNode.data.connectedBy.filter(
			(node: { id: string }) => node.id !== sourceNodeId,
		);

		targetNode.data.connectedBy =
			filteredConnectedBy.length > 0 ? filteredConnectedBy : [];

		const filteredConnectedTo = sourceNode.data.connectedTo.filter(
			(node: { id: string }) => node.id !== targetNodeId,
		);

		sourceNode.data.connectedTo =
			filteredConnectedTo.length > 0 ? filteredConnectedTo : [];
	} else {
		const filteredFulfilledBy = sourceNode.data.fulfilledBy.filter(
			(node: { id: string }) => node.id !== targetNodeId,
		);
		sourceNode.data.fulfilledBy =
			filteredFulfilledBy.length > 0 ? filteredFulfilledBy : [];

		const filteredFulfills = targetNode.data.fulfills.filter(
			(node: { id: string }) => node.id !== sourceNodeId,
		);
		targetNode.data.fulfills =
			filteredFulfills.length > 0 ? filteredFulfills : [];
	}

	if (newConnection === EdgeType.Part) {
		sourceNode.data.directPartOf = targetNodeId;
		targetNode.data.directParts = [
			...(targetNode.data.directParts ?? []),
			{
				id: sourceNodeId,
			},
		];
	} else if (newConnection === EdgeType.Connected) {
		sourceNode.data.connectedTo = [
			...(sourceNode.data.connectedTo ?? []),
			{
				id: targetNodeId,
			},
		];
		targetNode.data.connectedBy = [
			...(targetNode.data.connectedBy ?? []),
			{
				id: sourceNodeId,
			},
		];
	} else {
		sourceNode.data.fulfilledBy = [
			...(sourceNode.data.fulfilledBy ?? []),
			{
				id: targetNodeId,
			},
		];
		targetNode.data.fulfills = [
			...(targetNode.data.fulfills ?? []),
			{
				id: sourceNodeId,
			},
		];
	}
	await updateNode(sourceNode.id);
	await updateNode(targetNode.id);

	return true;
};
