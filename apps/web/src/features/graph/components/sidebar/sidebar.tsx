import { Sheet } from "~/components/ui/sheet";
import { useSidebar } from "~/features/graph/hooks";
import { CurrentEdge, CurrentNode } from ".";

export const Sidebar = () => {
	const { sidebar, closeSidebar } = useSidebar();

	return (
		<Sheet open={sidebar?.open} onOpenChange={() => closeSidebar()}>
			{sidebar.currentNode ? (
				<CurrentNode currentNode={sidebar.currentNode} />
			) : null}
			{sidebar.currentEdge ? (
				<CurrentEdge currentEdge={sidebar.currentEdge} />
			) : null}
		</Sheet>
	);
};
