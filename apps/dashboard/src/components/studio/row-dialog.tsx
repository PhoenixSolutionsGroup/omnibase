import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
	insertTableRow,
	updateTableRow,
} from "@/app/(dashboard)/(project)/projects/[project_id]/[project_branch]/studio/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CheckboxCard } from "../ui/checkbox-card";
import { DateTimePicker } from "../ui/date-time-picker";

interface RowColumn {
	name: string;
	type: string;
	format?: string;
	isPrimaryKey?: boolean;
	isNullable?: boolean;
	defaultValue?: string | null;
}

type FormValues = Record<string, string | boolean>;

function isRequired(col: RowColumn): boolean {
	return col.isNullable === false && !col.defaultValue;
}

function toFormValue(col: RowColumn, value: unknown): string | boolean {
	if (col.type === "bool") return value === true;
	if (value === null || value === undefined) return "";
	if (value instanceof Date) return value.toISOString();
	if (typeof value === "object") return JSON.stringify(value);
	return String(value);
}

function buildInitialValues(
	columns: RowColumn[],
	row: Record<string, unknown> | null | undefined,
): FormValues {
	if (!row) return {};
	const values: FormValues = {};
	for (const col of columns) {
		values[col.name] = toFormValue(col, row[col.name]);
	}
	return values;
}

interface RowDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	columns: RowColumn[];
	project: {
		project_id: string;
		branch_name: string;
	};
	tableName: string;
	schemaName: string;
	onSuccess: () => void;
	row?: Record<string, unknown> | null;
}

export function RowDialog({
	open,
	onOpenChange,
	columns,
	project,
	tableName,
	schemaName,
	onSuccess,
	row,
}: RowDialogProps) {
	const mode = row ? "edit" : "create";
	const [formData, setFormData] = useState<FormValues>(() =>
		buildInitialValues(columns, row),
	);
	const [loading, setLoading] = useState(false);

	// biome-ignore lint/correctness/useExhaustiveDependencies: reset only on open/row change, not when the columns array identity changes
	useEffect(() => {
		setFormData(buildInitialValues(columns, row));
	}, [open, row]);

	const handleCreate = async () => {
		const payload: Record<string, unknown> = { ...formData };

		for (const key of Object.keys(payload)) {
			if (payload[key] === "") payload[key] = null;
		}

		const result = await insertTableRow(
			project.project_id,
			project.branch_name,
			schemaName,
			tableName,
			payload,
		);
		if (!result.success) throw new Error(result.error);
		toast.success("Row created");
		onSuccess();
		onOpenChange(false);
	};

	const handleUpdate = async (current: Record<string, unknown>) => {
		const initial = buildInitialValues(columns, current);
		const payload: Record<string, unknown> = {};

		for (const col of columns) {
			const next = formData[col.name];
			if (next === initial[col.name]) continue;
			payload[col.name] = next === "" ? null : next;
		}

		if (Object.keys(payload).length === 0) {
			toast.info("No changes to save");
			onOpenChange(false);
			return;
		}

		const primaryKeys = columns
			.filter((col) => col.isPrimaryKey)
			.map((col) => col.name);

		const result = await updateTableRow(
			project.project_id,
			project.branch_name,
			schemaName,
			tableName,
			primaryKeys,
			current,
			payload,
		);
		if (!result.success) throw new Error(result.error);
		toast.success("Row updated");
		onSuccess();
		onOpenChange(false);
	};

	const handleSubmit = async () => {
		setLoading(true);
		try {
			if (row) {
				await handleUpdate(row);
			} else {
				await handleCreate();
			}
		} catch (e: unknown) {
			console.error(e);
			toast.error(e instanceof Error ? e.message : String(e));
		} finally {
			setLoading(false);
		}
	};

	const handleChange = (col: string, value: string | boolean) => {
		setFormData((prev) => ({ ...prev, [col]: value }));
	};

	return (
		<>
			{open && (
				<div
					aria-hidden="true"
					className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
					onClick={() => onOpenChange(false)}
				/>
			)}
			<div
				className={cn(
					"fixed inset-y-0 right-0 z-50 h-full w-full border-l bg-background p-6 shadow-lg transition-transform sm:max-w-sm",
					open ? "translate-x-0" : "translate-x-full",
				)}
				data-testid={`${mode}-row-panel`}
			>
				<div className="flex flex-col h-full">
					<div className="flex items-center justify-between">
						<h2 className="text-lg font-semibold">
							{mode === "edit" ? "Edit Row" : "Create New Row"}
						</h2>
						<Button
							variant="ghost"
							size="icon"
							onClick={() => onOpenChange(false)}
						>
							<span className="sr-only">Close</span>
							<X className="h-4 w-4" />
						</Button>
					</div>
					<div
						className="flex-1 overflow-y-auto py-4"
						data-testid={`${mode}-row-form`}
					>
						<div className="grid gap-4">
							{columns.map((col) => (
								<div key={col.name} className="grid gap-2">
									<Label>
										{col.name}
										{isRequired(col) && (
											<span className="text-destructive">*</span>
										)}{" "}
										<span className="text-xs text-muted-foreground">
											({col.type})
										</span>
									</Label>
									{col.type === "bool" ? (
										<div className="flex">
											<CheckboxCard
												id={`${mode}-field-${col.name}`}
												title={col.name}
												className="w-auto!"
												size="sm"
												checked={formData[col.name] === true}
												onCheckedChange={(c) =>
													handleChange(col.name, c === true)
												}
												data-testid={`${mode}-field-${col.name}`}
											/>
										</div>
									) : col.type === "timestamptz" ? (
										<div className="flex justify-start">
											<DateTimePicker
												value={(formData[col.name] as string | undefined) ?? ""}
												onChange={(v) => handleChange(col.name, v)}
												data-testid={`${mode}-field-${col.name}`}
											/>
										</div>
									) : (
										<Input
											value={String(
												typeof formData[col.name] === "string"
													? formData[col.name]
													: "",
											)}
											onChange={(e) => handleChange(col.name, e.target.value)}
											placeholder={col.format || col.type}
											data-testid={`${mode}-field-${col.name}`}
										/>
									)}
								</div>
							))}
						</div>
					</div>
					<div className="mt-auto flex justify-end gap-2 pt-4">
						<Button variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button
							onClick={handleSubmit}
							disabled={loading}
							data-testid={`${mode}-row-submit`}
						>
							{mode === "edit" ? "Update" : "Create"}
						</Button>
					</div>
				</div>
			</div>
		</>
	);
}
