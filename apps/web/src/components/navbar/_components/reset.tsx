import { LucideMonitorX } from "lucide-react";
import { toast } from "sonner";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "~/components/ui/tooltip";
import { deleteEdges } from "~/features/graph/actions/edges";
import { deleteNodes } from "~/features/graph/actions/nodes";

const ResetConfirm = () => {
	const reset = async () => {
		const deletedNodes = await deleteNodes();
		const deletedEdges = await deleteEdges();

		if (deletedNodes && deletedEdges) {
			toast.success("Editor reset");
		}
	};
	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<div className="flex items-center justify-center rounded-sm p-3 hover:bg-muted">
					<LucideMonitorX className="size-4 hover:cursor-pointer" />
					<span className="sr-only">Reset</span>
				</div>
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>
						Are you sure you want to reset the editor?
					</AlertDialogTitle>
					<AlertDialogDescription>
						This will delete all edges and nodes in the editor.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction onClick={() => reset()}>
						Continue
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};

export const Reset = () => (
	<TooltipProvider>
		<Tooltip>
			<TooltipTrigger>
				<ResetConfirm />
			</TooltipTrigger>
			<TooltipContent>
				<p className="text-xs text-gray-500 dark:text-gray-400">Reset editor</p>
			</TooltipContent>
		</Tooltip>
	</TooltipProvider>
);
