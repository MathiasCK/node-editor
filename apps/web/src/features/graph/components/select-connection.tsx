import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import { buttonVariants } from "~/features/graph/config";
import { useConnection, useNodes } from "~/features/graph/hooks";
import { addEdge } from "~/features/graph/utils/edges";
import { EdgeType, type NodeRelation } from "~/lib/types";
import { cn } from "~/lib/utils";

export const SelectConnection = () => {
	const {
		dialogOpen,
		edgeType,
		setEdgeType,
		params,
		closeDialog,
		blockConnection,
	} = useConnection();

	const nodes = useNodes();

	const createNewConnection = async () => {
		const newNodeRelations: NodeRelation[] = [];

		if (edgeType === EdgeType.Part) {
			const sourceNode = nodes.find((node) => node.id === params?.source);

			if (
				sourceNode?.data?.directPartOf &&
				sourceNode?.data?.directPartOf !== ""
			) {
				const partOfNode = nodes.find(
					(node) => node.id === sourceNode?.data?.directPartOf,
				);

				toast.error(
					`${sourceNode.data.customName === "" ? sourceNode.data.label : sourceNode.data.customName} is already part of ${partOfNode?.data?.customName === "" ? sourceNode?.data?.label : partOfNode?.data?.customName}`,
				);
				return;
			}

			newNodeRelations.push({
				nodeId: params?.target as string,
				relations: {
					directParts: {
						id: params?.source as string,
					},
					children: {
						id: params?.source as string,
					},
				},
			});

			newNodeRelations.push({
				nodeId: params?.source as string,
				relation: {
					parent: params?.target as string,
					directPartOf: params?.target as string,
				},
			});
		}

		if (edgeType === EdgeType.Connected) {
			newNodeRelations.push({
				nodeId: params?.source as string,
				relations: {
					connectedTo: {
						id: params?.target as string,
					},
				},
			});

			newNodeRelations.push({
				nodeId: params?.target as string,
				relations: {
					connectedBy: {
						id: params?.source as string,
					},
				},
			});
		}

		if (edgeType === EdgeType.Fulfilled) {
			newNodeRelations.push({
				nodeId: params?.source as string,
				relations: {
					fulfilledBy: {
						id: params?.target as string,
					},
				},
			});

			newNodeRelations.push({
				nodeId: params?.target as string,
				relations: {
					fulfills: {
						id: params?.source as string,
					},
				},
			});
		}

		await addEdge(edgeType as EdgeType, newNodeRelations, false);
		closeDialog();
	};

	useEffect(() => {
		setEdgeType(null);
	}, [setEdgeType]);

	return (
		<Dialog open={dialogOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle className="text-center text-muted-foreground">
						Select connection type
					</DialogTitle>
				</DialogHeader>
				<div className="flex h-full w-full flex-col items-center justify-center">
					<button
						type="button"
						className={cn(
							`${buttonVariants.edge} border-green-400 text-green-400 hover:bg-green-400 `,
							{
								"border-transparent bg-green-400 text-white":
									edgeType === EdgeType.Part,
							},
						)}
						onClick={() => setEdgeType(EdgeType.Part)}
					>
						Part of
					</button>
					{!blockConnection && (
						<button
							type="button"
							className={cn(
								`${buttonVariants.edge} border-2 border-connected text-connected hover:bg-connected`,
								{
									"border-transparent bg-connected text-white":
										edgeType === EdgeType.Connected,
								},
							)}
							onClick={() => setEdgeType(EdgeType.Connected)}
						>
							Connected to
						</button>
					)}
					{blockConnection && (
						<button
							type="button"
							className={cn(
								`${buttonVariants.edge} border-dotted border-amber-300 text-amber-300 hover:bg-amber-300`,
								{
									"border-transparent bg-amber-300 text-white":
										edgeType === EdgeType.Fulfilled,
								},
							)}
							onClick={() => setEdgeType(EdgeType.Fulfilled)}
						>
							Fulfilled by
						</button>
					)}
					<Button
						onClick={() => {
							createNewConnection();
						}}
					>
						Create connection
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
