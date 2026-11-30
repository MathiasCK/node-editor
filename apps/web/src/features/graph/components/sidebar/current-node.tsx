import { zodResolver } from "@hookform/resolvers/zod";
import { Trash } from "lucide-react";
import { type FC, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import { ScrollArea } from "~/components/ui/scroll-area";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import {
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from "~/components/ui/sheet";
import { deleteNode, updateNode } from "~/features/graph/actions/nodes";
import { buttonVariants } from "~/features/graph/config";
import { useNodes, useSidebar } from "~/features/graph/hooks";
import {
	capitalizeFirstLetter,
	displayNode,
	getReadableRelation,
} from "~/features/graph/utils";
import { getNodeRelations } from "~/features/graph/utils/nodes";
import { useDebounce } from "~/hooks";
import {
	AspectType,
	type CustomAttribute,
	type CustomNodeProps,
	type RelationType,
} from "~/lib/types";
import { cn } from "~/lib/utils";

interface Props {
	currentNode: CustomNodeProps;
}

const customAttributeSchema = z.object({
	name: z.string().min(1, "Name must contain at least 1 character(s)"),
	value: z.string().min(1, "Value must contain at least 1 character(s)"),
});

export const CurrentNode: FC<Props> = ({ currentNode }) => {
	const displayName = capitalizeFirstLetter(
		currentNode?.data?.customName
			? currentNode?.data?.customName
			: currentNode?.data?.label,
	);

	const { closeSidebar, openSidebar } = useSidebar();
	const nodes = useNodes();

	const nodeRelations = getNodeRelations(currentNode);
	const hasNodeRelations = nodeRelations.some(
		(nodeRelation) => nodeRelation.children.length > 0,
	);

	const addCustomAttribute = async (
		values: z.infer<typeof customAttributeSchema>,
	) => {
		const newAttributes = [
			...currentNode.data.customAttributes,
			{
				name: values.name,
				value: values.value,
			},
		];
		const updated = await updateNode(currentNode.id, {
			customAttributes: newAttributes,
		});

		if (updated) {
			currentNode.data.customAttributes = newAttributes;
			closeSidebar();
			setTimeout(() => {
				openSidebar(currentNode);
			}, 300);
			form.reset();
		}
	};

	const handleAspectChange = async (newAspectType: AspectType) => {
		const updated = await updateNode(currentNode.id, {
			aspect: newAspectType,
		});
		if (updated) {
			currentNode.data.aspect = newAspectType;
			closeSidebar();
			setTimeout(() => {
				openSidebar(currentNode);
			}, 300);
		}
	};

	const deleteCustomAttribute = async ({ name, value }: CustomAttribute) => {
		const newAttributes = currentNode.data.customAttributes.filter(
			(attr) => attr.name !== name && attr.value !== value,
		);

		const updated = await updateNode(currentNode.id, {
			customAttributes: newAttributes,
		});
		if (updated) {
			currentNode.data.customAttributes = newAttributes;
			closeSidebar();
			setTimeout(() => {
				openSidebar(currentNode);
			}, 300);
		}
	};

	const handleDelete = async () => {
		const deleted = await deleteNode(currentNode.id as string);

		if (deleted) {
			closeSidebar();
		}
	};

	const form = useForm<z.infer<typeof customAttributeSchema>>({
		resolver: zodResolver(customAttributeSchema),
		defaultValues: {
			name: "",
			value: "",
		},
	});

	const { register, watch, setValue } = useForm<{ nodeName: string }>({
		defaultValues: {
			nodeName: displayName,
		},
	});
	const nodeName = watch("nodeName");

	const focusNodeName = () => {
		setTimeout(() => {
			const input = document.querySelector(
				'input[name="nodeName"]',
			) as HTMLInputElement;
			input?.focus();
		}, 100);
	};

	const debouncedHandleChange = useDebounce(async (value: string) => {
		if (value === "" || nodeName === value) return;
		const nodeWithSameName = nodes.some(
			(node) => node.data.customName === value,
		);
		if (nodeWithSameName) {
			toast.error(`A node with the name "${value}" already exists`);
			return;
		}

		const updated = await updateNode(currentNode.id, {
			customName: value,
		});
		if (updated) {
			currentNode.data.customName = value;
			closeSidebar();
			setTimeout(() => {
				openSidebar(currentNode);
				focusNodeName();
			}, 300);
		}
	}, 1500);

	const [disabled, setDisabled] = useState<boolean>(true);
	setTimeout(() => {
		setDisabled(false);
	}, 1);

	return (
		<SheetContent className="bg:background z-40 flex flex-col justify-between">
			<SheetHeader>
				<SheetTitle className="flex items-center uppercase dark:text-white">
					<Input
						{...register("nodeName")}
						disabled={disabled}
						value={nodeName}
						onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
							setValue("nodeName", e.target.value);
							debouncedHandleChange(e.target.value);
						}}
						className="mr-4 text-lg font-semibold text-foreground"
					/>
				</SheetTitle>
				<SheetDescription>
					Created:{" "}
					{new Date(currentNode.data?.createdAt as number).toLocaleString()}
				</SheetDescription>
				<SheetDescription>
					Updated:{" "}
					{new Date(currentNode.data?.updatedAt as number).toLocaleString()}
				</SheetDescription>
			</SheetHeader>
			<ScrollArea className="h-full">
				<div className="my-4">
					<p className="mb-2 text-sm text-muted-foreground">Aspect type</p>
					<Select
						value={currentNode.data.aspect}
						onValueChange={handleAspectChange}
					>
						<SelectTrigger className="w-[180px]">
							<SelectValue placeholder={currentNode.data.aspect} />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectItem value={AspectType.Function}>Function</SelectItem>
								<SelectItem value={AspectType.Product}>Product</SelectItem>
								<SelectItem value={AspectType.Location}>Location</SelectItem>
								<SelectItem value={AspectType.Empty}>Empty</SelectItem>
							</SelectGroup>
						</SelectContent>
					</Select>
				</div>
				{hasNodeRelations && (
					<div className="my-8 ">
						{nodeRelations.map((nodeRelation) => {
							if (nodeRelation.children?.length === 0) return null;

							return (
								<div key={nodeRelation.key}>
									<p className="mb-2 text-sm text-muted-foreground">
										{getReadableRelation(nodeRelation.key as RelationType)}
									</p>
									{nodeRelation.children?.map((c) => {
										const node = nodes.find((node) => node.id === c.id);

										return (
											<Button
												key={`${nodeRelation.key}_${c.id}_link_button`}
												variant="ghost"
												onClick={() => displayNode(c.id as string)}
											>
												{node?.data?.customName === ""
													? node.data?.label
													: node?.data.customName}
											</Button>
										);
									})}
								</div>
							);
						})}
					</div>
				)}
				<Form {...form}>
					<form
						className="my-4"
						onSubmit={form.handleSubmit(addCustomAttribute)}
					>
						<p className="text-sm text-muted-foreground">Custom attributes</p>
						<div className="flex items-start justify-center">
							<FormField
								control={form.control}
								name="name"
								render={({ field }) => (
									<FormControl>
										<FormItem>
											<FormControl>
												<Input
													{...field}
													placeholder="Name"
													className={cn("my-2 mr-2 flex-1", {
														"border-red-500": form.formState.errors.value,
													})}
												/>
											</FormControl>
											<FormMessage className="text-xs text-red-600" />
										</FormItem>
									</FormControl>
								)}
							/>

							<FormField
								control={form.control}
								name="value"
								render={({ field }) => (
									<FormControl>
										<FormItem>
											<FormControl>
												<Input
													{...field}
													name="value"
													placeholder="Value"
													className={cn("my-2 mr-2 flex-1", {
														"border-red-500": form.formState.errors.value,
													})}
												/>
											</FormControl>
											<FormMessage className="text-xs text-red-600" />
										</FormItem>
									</FormControl>
								)}
							/>
							<Button type="submit" className="w-25 my-2" size="sm">
								Add
							</Button>
						</div>
						{currentNode.data.customAttributes.length > 0 && (
							<>
								{currentNode.data.customAttributes.map((attr, i) => (
									<div
										key={i}
										className="my-2 flex items-center text-muted-foreground"
									>
										<Trash
											onClick={() => deleteCustomAttribute(attr)}
											size={10}
											className="text-md mr-2 font-semibold hover:cursor-pointer hover:text-white"
										/>
										<p className="text-sm ">
											{attr.name}: {attr.value}
										</p>
									</div>
								))}
							</>
						)}
					</form>
				</Form>
			</ScrollArea>
			<SheetFooter>
				<Button
					className={buttonVariants.danger}
					variant="outline"
					onClick={handleDelete}
				>
					Delete
				</Button>
			</SheetFooter>
		</SheetContent>
	);
};
