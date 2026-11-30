import type { Connection, Edge } from "reactflow";
import { toast } from "sonner";
import { createEdge } from "~/features/graph/actions/edges";
import {
	getConnectionParams,
	getEdges,
	getNodes,
	openConnectionDialog,
	setConnectionParams,
} from "~/features/graph/hooks";
import { sessionUserAtom } from "~/hooks/useSessionUser";
import { store } from "~/lib/store";
import { EdgeType, type NodeRelation } from "~/lib/types";
import { isBlock, isConnector, isTerminal } from ".";
import { handleNewNodeRelations } from "./nodes";

export const onConnect = async (params: Edge | Connection) => {
	const nodes = getNodes();

	setConnectionParams(params);

	const newNodeRelations: NodeRelation[] = [];

	if (params.source === params.target) {
		toast.error("Cannot connect node to itself");
		return;
	}

	if (isTerminal(params.target as string) && isBlock(params.source as string)) {
		const terminal = nodes.find((t) => t.id === params.target);

		if (terminal?.data?.terminalOf) {
			const block = nodes.find((b) => b.id === terminal?.data?.terminalOf);
			toast.error(
				`Terminal ${terminal?.data?.customName === "" ? terminal?.data?.label : terminal?.data?.customName} is already a terminal of ${block?.data?.customName === "" ? terminal?.data?.terminalOf : block?.data?.customName}`,
			);
			return;
		}

		newNodeRelations.push({
			nodeId: params.target as string,
			relation: {
				terminalOf: params.source as string,
			},
		});

		newNodeRelations.push({
			nodeId: params.source as string,
			relations: {
				terminals: {
					id: params.target as string,
				},
			},
		});

		return addEdge(EdgeType.Connected, newNodeRelations);
	}

	if (isBlock(params.target as string) && isTerminal(params.source as string)) {
		const terminal = nodes.find((t) => t.id === params.source);

		if (terminal?.data?.terminalOf) {
			const block = nodes.find((b) => b.id === terminal?.data?.terminalOf);
			toast.error(
				`Terminal ${terminal?.data?.customName === "" ? terminal?.data?.label : terminal?.data?.customName} is already a terminal of ${block?.data?.customName === "" ? block?.data?.label : block?.data?.customName}`,
			);
			return;
		}

		newNodeRelations.push({
			nodeId: params.source as string,
			relation: {
				terminalOf: params.target as string,
			},
		});

		newNodeRelations.push({
			nodeId: params.target as string,
			relations: {
				terminals: {
					id: params.source as string,
				},
			},
		});

		return addEdge(EdgeType.Connected, newNodeRelations);
	}

	if (
		isTerminal(params.source as string) &&
		isTerminal(params.target as string)
	) {
		const targetTerminal = nodes.find((node) => node.id === params.target);
		const sourceTerminal = nodes.find((node) => node.id === params.source);

		if (targetTerminal?.data.transferedBy) {
			toast.error(
				`Terminal ${targetTerminal?.data.customName === "" ? targetTerminal.data.label : targetTerminal?.data.customName} is already being transferred by another terminal`,
			);
			return;
		}

		if (sourceTerminal?.data.transfersTo) {
			toast.error(
				`Terminal ${sourceTerminal?.data.customName === "" ? sourceTerminal.data.label : sourceTerminal?.data.customName} is already transferring to another terminal`,
			);
			return;
		}

		newNodeRelations.push({
			nodeId: params.source as string,
			relation: {
				transfersTo: params.target as string,
			},
		});

		newNodeRelations.push({
			nodeId: params.target as string,
			relation: {
				transferedBy: params.source as string,
			},
		});

		return addEdge(EdgeType.Transfer, newNodeRelations);
	}

	if (
		(isTerminal(params.source as string) &&
			isConnector(params.target as string)) ||
		(isConnector(params.source as string) &&
			isTerminal(params.target as string))
	) {
		newNodeRelations.push({
			nodeId: params.source as string,
			relations: {
				connectedTo: {
					id: params.target as string,
				},
			},
		});

		newNodeRelations.push({
			nodeId: params.target as string,
			relations: {
				connectedBy: {
					id: params.source as string,
				},
			},
		});

		return addEdge(EdgeType.Connected, newNodeRelations);
	}

	if (
		isConnector(params.source as string) &&
		isConnector(params.target as string)
	) {
		newNodeRelations.push({
			nodeId: params.source as string,
			relations: {
				connectedTo: {
					id: params.target as string,
				},
			},
		});

		newNodeRelations.push({
			nodeId: params.target as string,
			relations: {
				connectedBy: {
					id: params.source as string,
				},
			},
		});

		return addEdge(EdgeType.Connected, newNodeRelations);
	}

	return openConnectionDialog(
		isBlock(params.source as string) && isBlock(params.target as string),
	);
};

export const addEdge = async (
	edgeType: EdgeType,
	newNodeRelations: NodeRelation[],
	lockConnection = true,
) => {
	const edges = getEdges();
	const params = getConnectionParams();
	const user = store.get(sessionUserAtom);

	if (!params) {
		toast.error("No connection in progress. Refresh the page & try again");

		return null;
	}

	const currentDate = Date.now();
	const id = edges.length.toString();

	const newEdge = {
		...params,
		id: `reactflow__edge-${params.source}${params.sourceHandle}-${params.target}${params.targetHandle}`,
		type: edgeType,
		data: {
			id,
			label: `Edge ${id}`,
			lockConnection,
			createdAt: currentDate,
			updatedAt: currentDate,
			createdBy: user?.id,
		},
	};

	const edge = await createEdge(newEdge as Edge);

	if (edge) {
		handleNewNodeRelations(newNodeRelations as NodeRelation[]);
	}
};
