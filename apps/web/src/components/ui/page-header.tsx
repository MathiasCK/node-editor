import { Skeleton } from "~/components/ui/skeleton";

export interface PageHeaderProps {
	title?: string;
	description?: string;
}

export const PageHeaderSkeleton = ({ title, description }: PageHeaderProps) => (
	<header className="space-y-1">
		<Skeleton fitContent>
			<h1 className="font-semibold text-2xl tracking-tight">
				{title ?? "Lorem ipsum dolor sit."}
			</h1>
		</Skeleton>
		<Skeleton fitContent>
			<p className="text-muted-foreground text-sm">
				{description ?? "Lorem ipsum dolor sit amet, consectetur adipisicing."}
			</p>
		</Skeleton>
	</header>
);

export const PageHeader = ({ title, description }: PageHeaderProps) => (
	<header className="space-y-1">
		<h1 className="font-semibold text-2xl tracking-tight">{title}</h1>
		<p className="text-muted-foreground text-sm">{description}</p>
	</header>
);
