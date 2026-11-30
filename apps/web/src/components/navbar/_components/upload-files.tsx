import { zodResolver } from "@hookform/resolvers/zod";
import { UploadCloud } from "lucide-react";
import { useState } from "react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import type { Edge, Node } from "reactflow";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTrigger,
} from "~/components/ui/dialog";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "~/components/ui/tooltip";
import { uploadEdges } from "~/features/graph/actions/edges";
import { uploadNodes } from "~/features/graph/actions/nodes";
import { useGraph } from "~/features/graph/hooks";
import { generateNewNodeId } from "~/features/graph/utils";
import { validateJsonFiles } from "~/features/graph/utils/validators";
import { useSessionUser } from "~/hooks/useSessionUser";

const filesSchema = z.object({
	files: z
		.array(z.instanceof(File))
		.min(2, { message: "Two JSON files are required" })
		.max(2, { message: "Only two JSON files are allowed" }),
});

const UploadFileDialog = () => {
	const user = useSessionUser();
	const { nodes, edges } = useGraph();
	const [dialogOpen, setDialogOpen] = useState<boolean>(false);

	const {
		control,
		handleSubmit,
		setError,
		clearErrors,
		formState: { errors },
	} = useForm<{ files: File[] }>({
		resolver: zodResolver(filesSchema),
	});

	const onSubmit: SubmitHandler<{ files: File[] }> = async (
		data: z.infer<typeof filesSchema>,
	) => {
		const errorMessage = await validateJsonFiles(data.files);
		if (errorMessage) {
			setError("files", { type: "manual", message: errorMessage });
			return;
		}

		clearErrors("files");

		const dataToUpload: { nodes: Node[]; edges: Edge[] } = {
			nodes: [],
			edges: [],
		};

		const fileReadPromises = data.files.map((file) => {
			return new Promise<void>((resolve, reject) => {
				const reader = new FileReader();

				reader.onload = (e: ProgressEvent<FileReader>) => {
					try {
						if (file.name === "nodes.json") {
							dataToUpload.nodes = JSON.parse(e.target?.result as string);
						} else {
							dataToUpload.edges = JSON.parse(e.target?.result as string);
						}
						resolve();
					} catch (error) {
						reject(error);
					}
				};

				reader.onerror = () => reject(reader.error);

				reader.readAsText(file);
			});
		});

		try {
			await Promise.all(fileReadPromises);

			const idsToReplace: Record<string, string> = {};

			// Make sure node data is updated with new data
			for (const node of dataToUpload.nodes) {
				const currentDate = Date.now();
				node.data.createdBy = user?.id;
				node.data.createdAt = currentDate;
				node.data.updatedAt = currentDate;

				const connectedEdges = dataToUpload.edges.filter((edge) =>
					edge.id.includes(node.id),
				);

				const newNodeId = generateNewNodeId(node.id);
				idsToReplace[node.id] = newNodeId;

				// Make sure all edges with relation to old node ids are updated with new ones
				for (const edge of connectedEdges) {
					edge.id = edge.id.replace(node.id, newNodeId);
					edge.data.createdBy = user?.id;
					edge.data.createdAt = currentDate;
					edge.data.updatedAt = currentDate;
					if (edge.source === node.id) {
						edge.source = newNodeId;
					} else {
						edge.target = newNodeId;
					}
				}
				node.id = newNodeId;
			}

			// Make sure all nodes with relation to old node ids are updated with new ones
			for (const node of dataToUpload.nodes) {
				for (const key in node.data) {
					if (typeof node.data[key] === "string") {
						if (Object.keys(idsToReplace).includes(node.data[key])) {
							node.data[key] = idsToReplace[node.data[key]];
						}
					}

					if (Array.isArray(node.data[key])) {
						node.data[key] = node.data[key].map((value: { id: string }) => {
							if (Object.keys(idsToReplace).includes(value.id)) {
								value.id = idsToReplace[value.id];
							}
							return value;
						});
					}
				}
			}

			const uploadedNodes = await uploadNodes(dataToUpload.nodes);
			const uploadedEdges = await uploadEdges(dataToUpload.edges);
			if (uploadedNodes && uploadedEdges) {
				setDialogOpen(false);
			}
		} catch (_error) {
			toast.error("There was an error processing the files");
		}
	};

	return (
		<Dialog
			open={dialogOpen}
			onOpenChange={(e) => {
				if (!e) setDialogOpen(false);
			}}
		>
			<DialogTrigger
				asChild
				onClick={() => {
					if (nodes.length > 0 || edges.length > 0) {
						toast.error(
							"Please clear the current editor before uploading new files",
						);
						return;
					}
					setDialogOpen(true);
				}}
			>
				<div className="flex items-center justify-center rounded-sm p-3 hover:bg-muted">
					<UploadCloud className="size-4 hover:cursor-pointer" />
					<span className="sr-only">Upload nodes.json & edges.json</span>
				</div>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>Upload nodes.json & edges.json</DialogHeader>
				<form onSubmit={handleSubmit(onSubmit)}>
					<Controller
						name="files"
						control={control}
						defaultValue={[]}
						render={({ field: { onChange, onBlur } }) => (
							<input
								type="file"
								onBlur={onBlur}
								onChange={(e) => onChange([...(e.target.files ?? [])])}
								multiple
								required
							/>
						)}
					/>
					{errors.files && (
						<p className="my-2 text-red-500">{errors.files.message}</p>
					)}
					<Button type="submit">Submit</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export const UploadFiles = () => {
	return (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger>
					<UploadFileDialog />
				</TooltipTrigger>
				<TooltipContent>
					<p className="text-xs text-gray-500 dark:text-gray-400">
						Upload files
					</p>
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
};
