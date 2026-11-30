import { tryCatch } from "@mckio/utils";
import { getConnectedEdges, type Node } from "reactflow";
import { toast } from "sonner";
import { rpc } from "#rpc";
import { deleteEdge } from "~/features/graph/actions/edges";
import { reportFailure } from "~/features/graph/actions/report";
import { getEdges, getNodes, setNodes } from "~/features/graph/hooks";
import { startLoading, stopLoading } from "~/hooks/useLoading";
import type { UpdateNode } from "~/lib/types";

const refreshNodes = async () => {
	const [nodes] = await tryCatch(rpc.nodes.list());

	if (nodes) setNodes(nodes as Node[]);
};

export const createNode = async (node: Node) => {
	const nodes = getNodes();

	startLoading();

	const [created, error] = await tryCatch(rpc.nodes.create(node));

	stopLoading();

	if (error) {
		reportFailure(error, "Error creating node");

		return null;
	}

	setNodes([...nodes, created as Node]);
	toast.success("Node created successfully!");

	return created as Node;
};

export const updateNode = async (
	nodeToUpdateId: string,
	newNodeData?: UpdateNode,
) => {
	const nodes = getNodes();
	const nodeToUpdate = nodes.find((node) => node.id === nodeToUpdateId);

	if (!nodeToUpdate) {
		toast.error(`Node with id ${nodeToUpdateId} not found. Please try again.`);

		return null;
	}

	if (newNodeData) {
		startLoading();
		Object.assign(nodeToUpdate.data, newNodeData);
	}

	nodeToUpdate.data.updatedAt = Date.now();

	const [updated, error] = await tryCatch(rpc.nodes.update(nodeToUpdate));

	stopLoading();

	if (error) {
		reportFailure(error, "Error updating node");

		return null;
	}

	setNodes(
		nodes.map((node) => (node.id === updated.id ? (updated as Node) : node)),
	);

	if (newNodeData) toast.success("Node updated successfully!");

	return updated as Node;
};

export const deleteNode = async (nodeToDeleteId: string) => {
	const nodes = getNodes();
	const edges = getEdges();
	const nodeToDelete = nodes.find((node) => node.id === nodeToDeleteId);

	if (!nodeToDelete?.id) {
		toast.error(`Error deleting node - ${nodeToDeleteId} not found`);

		return null;
	}

	startLoading();

	for (const edge of getConnectedEdges([nodeToDelete], edges)) {
		await deleteEdge(edge.id, nodeToDeleteId);
	}

	const [, error] = await tryCatch(rpc.nodes.remove({ id: nodeToDelete.id }));

	stopLoading();
	await refreshNodes();

	if (error) {
		reportFailure(error, "Error deleting node");

		return null;
	}

	toast.success("Node deleted successfully!");

	return nodeToDelete.id;
};

export const deleteNodes = async () => {
	startLoading();

	const [, error] = await tryCatch(rpc.nodes.removeAll());

	stopLoading();

	if (error) {
		reportFailure(error, "Error deleting nodes");

		return false;
	}

	setNodes([]);

	return true;
};

export const uploadNodes = async (nodesToAdd: Node[]) => {
	startLoading();

	const [, error] = await tryCatch(rpc.nodes.upload(nodesToAdd));

	stopLoading();
	await refreshNodes();

	if (error) {
		reportFailure(error, "Error uploading nodes");

		return false;
	}

	toast.success("Nodes uploaded successfully!");

	return true;
};
