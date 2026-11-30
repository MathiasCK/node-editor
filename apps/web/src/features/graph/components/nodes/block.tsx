import { useSidebar } from "~/features/graph/hooks";
import { capitalizeFirstLetter } from "~/features/graph/utils";
import type { CustomNodeProps } from "~/lib/types";
import { Handles } from "./handles";

export const Block = (props: CustomNodeProps) => {
	const { openSidebar } = useSidebar();

	return (
		<figure id={props.data.label}>
			<button
				type="button"
				onClick={() => openSidebar(props)}
				className={`min-h-12 w-24 rounded-xl bg-${props.data.aspect}-light dark:bg-${props.data.aspect}-dark`}
			>
				<header className="flex min-h-12 w-full items-center justify-center">
					<p
						className={`text-center text-${props.data.aspect}-foreground-light dark:text-${props.data.aspect}-foreground-dark`}
					>
						{props.data.customName === ""
							? capitalizeFirstLetter(props.data.label)
							: props.data.customName}
					</p>
				</header>
			</button>
			<Handles nodeId={props.data.label} />
		</figure>
	);
};
