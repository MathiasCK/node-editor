import { tryCatch } from "@mckio/utils";
import type { Edge } from "reactflow";
import { toast } from "sonner";
import { rpc } from "#rpc";
import { reportFailure } from "~/features/graph/actions/report";
import { getEdges, setEdges } from "~/features/graph/hooks";
import { updateNodeRelations } from "~/features/graph/utils/nodes";
import { startLoading, stopLoading } from "~/hooks/useLoading";
import type { EdgeType, EdgeWithEdgeId } from "~/lib/types";

const refreshEdges = async () => {
	const [edges] = await tryCatch(rpc.edges.list());

	if (edges) setEdges(edges as Edge[]);
};

export const createEdge = async (edge: Edge) => {
	const edges = getEdges();

	startLoading();

	const [created, error] = await tryCatch(rpc.edges.create(edge));

	stopLoading();

	if (error) {
		reportFailure(error, "Error creating edge");

		return null;
	}

	const createdEdge = { ...created, id: created.id.toString() } as Edge;

	setEdges(edges.concat(createdEdge));
	toast.success("Edge created successfully!");

	return createdEdge;
};

export const updateEdge = async (
	edgeToUpdateId: string,
	newConnection: EdgeType,
) => {
	const edges = getEdges();
	const edgeToUpdate = edges.find((edge) => edge.id === edgeToUpdateId);

	if (!edgeToUpdate) {
		toast.error(`Error updating edge - ${edgeToUpdateId} not found`);

		return null;
	}

	startLoading();

	edgeToUpdate.type = newConnection;
	edgeToUpdate.data.updatedAt = Date.now();

	const [updated, error] = await tryCatch(rpc.edges.update(edgeToUpdate));

	stopLoading();

	if (error) {
		reportFailure(error, "Error updating edge");

		return null;
	}

	setEdges(
		edges.map((edge) => (edge.id === updated.id ? (updated as Edge) : edge)),
	);
	toast.success("Edge updated successfully!");

	return updated as Edge;
};

export const deleteEdge = async (
	edgeIdToDelete: string,
	nodeToDeleteId?: string,
) => {
	const edges = getEdges();
	const edgeToDelete = edges.find(
		(edge) => edge.id === edgeIdToDelete,
	) as EdgeWithEdgeId;

	if (!edgeToDelete?.id) {
		toast.error(`Error deleting edge - ${edgeIdToDelete} not found`);

		return null;
	}

	startLoading();

	const [, error] = await tryCatch(rpc.edges.remove({ id: edgeToDelete.id }));

	stopLoading();

	if (error) {
		reportFailure(error, "Error deleting edge");

		return null;
	}

	toast.success("Edge deleted successfully!");
	await refreshEdges();
	await updateNodeRelations(edgeToDelete, nodeToDeleteId);

	return edgeIdToDelete;
};

export const deleteEdges = async () => {
	startLoading();

	const [, error] = await tryCatch(rpc.edges.removeAll());

	stopLoading();

	if (error) {
		reportFailure(error, "Error deleting edges");

		return false;
	}

	setEdges([]);

	return true;
};

export const uploadEdges = async (edgesToAdd: Edge[]) => {
	startLoading();

	const [, error] = await tryCatch(rpc.edges.upload(edgesToAdd));

	stopLoading();
	await refreshEdges();

	if (error) {
		reportFailure(error, "Error uploading edges");

		return false;
	}

	toast.success("Edges uploaded successfully!");

	return true;
};
