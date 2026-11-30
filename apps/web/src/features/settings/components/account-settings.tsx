"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "next-themes";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { Skeleton } from "~/components/ui/skeleton";
import { useUpdateOwnPassword } from "~/features/settings/hooks/useSettings";
import type { SessionUser } from "~/lib/session";

const passwordSchema = z
	.object({
		password: z
			.string()
			.min(2, "Password must contain at least 2 character(s)"),
		repeatPassword: z.string(),
	})
	.superRefine((data, ctx) => {
		if (data.password !== data.repeatPassword) {
			ctx.addIssue({
				path: ["repeatPassword"],
				message: "Passwords do not match",
				code: "custom",
			});
		}
	});

export interface AccountSettingsProps {
	user: SessionUser;
}

export const AccountSettings = ({ user }: AccountSettingsProps) => {
	const { theme, setTheme } = useTheme();
	const { mutate: updatePassword, isPending } = useUpdateOwnPassword();

	const form = useForm<z.infer<typeof passwordSchema>>({
		resolver: zodResolver(passwordSchema),
		defaultValues: { password: "", repeatPassword: "" },
	});

	const handleSubmit = (values: z.infer<typeof passwordSchema>) =>
		updatePassword(values.password, { onSuccess: () => form.reset() });

	return (
		<div className="flex w-[400px] max-w-[90vw] flex-col gap-4">
			<Card>
				<CardHeader>
					<CardTitle>Account</CardTitle>
				</CardHeader>
				<CardContent className="flex flex-col gap-2 text-sm">
					<div className="flex justify-between">
						<span className="text-muted-foreground">Username</span>
						<span>{user.username}</span>
					</div>
					<div className="flex justify-between">
						<span className="text-muted-foreground">Role</span>
						<span>{user.role}</span>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Appearance</CardTitle>
				</CardHeader>
				<CardContent>
					<Select value={theme ?? "system"} onValueChange={setTheme}>
						<SelectTrigger>
							<SelectValue placeholder="Theme" />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectItem value="light">Light</SelectItem>
								<SelectItem value="dark">Dark</SelectItem>
								<SelectItem value="system">System</SelectItem>
							</SelectGroup>
						</SelectContent>
					</Select>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Change password</CardTitle>
				</CardHeader>
				<CardContent>
					<Form {...form}>
						<form
							onSubmit={form.handleSubmit(handleSubmit)}
							className="flex flex-col gap-3"
						>
							<FormField
								control={form.control}
								name="password"
								render={({ field }) => (
									<FormItem>
										<FormLabel>New password</FormLabel>
										<FormControl>
											<Input type="password" placeholder="••••••" {...field} />
										</FormControl>
										<FormMessage className="text-red-500" />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="repeatPassword"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Repeat password</FormLabel>
										<FormControl>
											<Input type="password" placeholder="••••••" {...field} />
										</FormControl>
										<FormMessage className="text-red-500" />
									</FormItem>
								)}
							/>
							<Button type="submit" disabled={isPending} className="mt-2">
								Update password
							</Button>
						</form>
					</Form>
				</CardContent>
			</Card>
		</div>
	);
};

export const AccountSettingsSkeleton = () => (
	<div className="flex w-[400px] max-w-[90vw] flex-col gap-4">
		<Skeleton className="h-32 w-full" />
		<Skeleton className="h-28 w-full" />
		<Skeleton className="h-64 w-full" />
	</div>
);
