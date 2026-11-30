import { Suspense } from "react";
import { rpc } from "#rpc";
import {
	NodeGraph,
	NodeGraphSkeleton,
} from "~/features/graph/components/node-graph";
import { seo } from "~/lib/seo";

export const generateHomePageMetadata = () =>
	seo.buildMetadata({
		title: "Graph",
		description: "Create, connect and manage nodes and the edges between them.",
		locale: "en",
		pathname: "/",
	});

export const HomePageSkeleton = () => <NodeGraphSkeleton />;

const UnsuspendedHomePage = async () => {
	const [nodes, edges] = await Promise.all([
		rpc.nodes.list(),
		rpc.edges.list(),
	]);

	return <NodeGraph initialNodes={nodes} initialEdges={edges} />;
};

export const HomePage: typeof UnsuspendedHomePage = async () => (
	<Suspense fallback={<HomePageSkeleton />}>
		<UnsuspendedHomePage />
	</Suspense>
);
