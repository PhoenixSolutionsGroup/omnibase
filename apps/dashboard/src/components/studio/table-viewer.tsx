"use client";

import { format } from "date-fns";
import {
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	Check,
	ChevronLeft,
	ChevronRight,
	Columns3,
	Loader2,
	MoreHorizontal,
	Plus,
	Trash,
} from "lucide-react";
import {
	type ComponentProps,
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import {
	deleteTableRows,
	fetchTableRows,
} from "@/app/(dashboard)/(project)/projects/[project_id]/[project_branch]/studio/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Input } from "../ui/input";
import { FilterBuilder, type FilterItem } from "./filter-builder";
import { RLSViewer } from "./rls-viewer";
import { RowDialog } from "./row-dialog";

interface ColumnDefinition {
	name: string;
	type: string;
	format?: string;
	isPrimaryKey?: boolean;
	isNullable?: boolean;
	defaultValue?: string | null;
}

interface TableViewerProps {
	tableName: string;
	tableDefinition: {
		name: string;
		schemaName: string;
		columns: ColumnDefinition[];
	};
	project: {
		project_id: string;
		branch_name: string;
	};
}

// Local implementation of CheckboxItem for the custom DropdownMenu
const DropdownMenuCheckboxItem = ({
	checked,
	onCheckedChange,
	children,
	...props
}: {
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	children: ReactNode;
} & Omit<ComponentProps<typeof DropdownMenuItem>, "onClick" | "children">) => {
	return (
		<DropdownMenuItem
			onClick={(_e) => {
				onCheckedChange(!checked);
			}}
			{...props}
		>
			<Check
				className={cn("mr-2 h-4 w-4", checked ? "opacity-100" : "opacity-0")}
			/>
			{children}
		</DropdownMenuItem>
	);
};

export function TableViewer({
	tableName,
	tableDefinition,
	project,
}: TableViewerProps) {
	const [data, setData] = useState<Record<string, unknown>[]>([]);
	const [loading, setLoading] = useState(true);
	const [page, setPage] = useState(0);
	const [pageSize, setPageSize] = useState(20);
	const [total, setTotal] = useState(0);
	const [pageInput, setPageInput] = useState<string>("1");
	const [sort, setSort] = useState<{
		column: string;
		order: "asc" | "desc";
	} | null>(null);
	const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
	const [filters, setFilters] = useState<FilterItem[]>([]);

	// Columns visibility state - load from localStorage if available
	const storageKey = `studio-columns-${tableDefinition.schemaName}-${tableName}`;
	const storageKeyWidths = `studio-column-widths-${tableDefinition.schemaName}-${tableName}`;

	useEffect(() => {
		setPageInput(String(page + 1));
	}, [page]);

	const [visibleColumns, setVisibleColumns] = useState<Set<string>>(() => {
		if (typeof window !== "undefined") {
			const saved = localStorage.getItem(storageKey);
			if (saved) {
				try {
					return new Set(JSON.parse(saved));
				} catch {}
			}
		}
		return new Set(tableDefinition.columns.map((c) => c.name));
	});

	// Column widths state - load from localStorage
	const [columnWidths, setColumnWidths] = useState<Record<string, number>>(
		() => {
			if (typeof window !== "undefined") {
				const saved = localStorage.getItem(storageKeyWidths);
				if (saved) {
					try {
						return JSON.parse(saved);
					} catch {}
				}
			}
			return {};
		},
	);

	// Reload column widths when table changes
	useEffect(() => {
		const savedWidths = localStorage.getItem(storageKeyWidths);
		if (savedWidths) {
			try {
				setColumnWidths(JSON.parse(savedWidths));
			} catch {
				setColumnWidths({});
			}
		} else {
			setColumnWidths({});
		}
	}, [storageKeyWidths]);

	// Persist column visibility to localStorage
	useEffect(() => {
		localStorage.setItem(
			storageKey,
			JSON.stringify(Array.from(visibleColumns)),
		);
	}, [visibleColumns, storageKey]);

	// Persist column widths to localStorage
	useEffect(() => {
		localStorage.setItem(storageKeyWidths, JSON.stringify(columnWidths));
	}, [columnWidths, storageKeyWidths]);

	// Column resize state
	const [resizing, setResizing] = useState<{
		column: string;
		startX: number;
		startWidth: number;
	} | null>(null);

	// Handle column resize
	const handleResizeStart = useCallback(
		(e: React.MouseEvent, columnName: string) => {
			e.preventDefault();
			e.stopPropagation();
			const headerCell = (e.target as HTMLElement).closest("th");
			const startWidth = headerCell?.offsetWidth || 150;
			setResizing({
				column: columnName,
				startX: e.clientX,
				startWidth,
			});
		},
		[],
	);

	useEffect(() => {
		if (!resizing) return;

		const handleMouseMove = (e: MouseEvent) => {
			const diff = e.clientX - resizing.startX;
			const newWidth = Math.max(200, resizing.startWidth + diff);
			setColumnWidths((prev) => ({
				...prev,
				[resizing.column]: newWidth,
			}));
		};

		const handleMouseUp = () => {
			setResizing(null);
		};

		document.addEventListener("mousemove", handleMouseMove);
		document.addEventListener("mouseup", handleMouseUp);

		return () => {
			document.removeEventListener("mousemove", handleMouseMove);
			document.removeEventListener("mouseup", handleMouseUp);
		};
	}, [resizing]);

	const getVisibleColumns = useCallback(() => {
		return tableDefinition.columns.filter((c) => visibleColumns.has(c.name));
	}, [visibleColumns, tableDefinition.columns]);

	const [rowDialogOpen, setRowDialogOpen] = useState(false);
	const [editRow, setEditRow] = useState<Record<string, unknown> | null>(null);
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [_showRLS, _setShowRLS] = useState(true);

	const inFlightRef = useRef<string | null>(null);

	const fetchTableData = useCallback(async () => {
		const requestKey = JSON.stringify({
			schemaName: tableDefinition.schemaName,
			tableName,
			page,
			pageSize,
			sort,
			filters: filters.map(({ column, operator, value }) => [
				column,
				operator,
				value,
			]),
		});
		if (inFlightRef.current === requestKey) {
			return;
		}
		inFlightRef.current = requestKey;
		setLoading(true);
		try {
			const result = await fetchTableRows(
				project.project_id,
				project.branch_name,
				tableDefinition.schemaName,
				tableName,
				{
					page,
					pageSize,
					sort,
					filters: filters.map(({ column, operator, value }) => ({
						column,
						operator,
						value,
					})),
				},
			);

			if (!result.success) {
				throw new Error(result.error || "Failed to fetch rows");
			}

			setData(result.rows || []);
			setTotal(result.total || 0);
		} catch (err: unknown) {
			const message = err instanceof Error ? err.message : String(err);
			toast.error(`Error fetching data: ${message}`);
		} finally {
			inFlightRef.current = null;
			setLoading(false);
		}
	}, [
		project.project_id,
		project.branch_name,
		tableDefinition.schemaName,
		tableName,
		page,
		pageSize,
		sort,
		filters,
	]);

	useEffect(() => {
		fetchTableData();
	}, [fetchTableData]);

	const handleSort = (column: string) => {
		setPage(0);
		if (sort?.column === column) {
			if (sort.order === "asc") {
				setSort({ column, order: "desc" });
			} else {
				setSort(null);
			}
		} else {
			setSort({ column, order: "asc" });
		}
	};

	const handleSelectRow = (id: string) => {
		const newSelected = new Set(selectedRows);
		if (newSelected.has(id)) {
			newSelected.delete(id);
		} else {
			newSelected.add(id);
		}
		setSelectedRows(newSelected);
	};

	const primaryKeys = tableDefinition.columns
		.filter((column) => column.isPrimaryKey)
		.map((column) => column.name);

	const getRowId = (row: Record<string, unknown>) => {
		if (primaryKeys.length > 0) {
			return primaryKeys.map((key) => String(row[key])).join("|");
		}
		return String(row.__studio_ctid);
	};

	const handleSelectAll = () => {
		if (selectedRows.size === data.length && data.length > 0) {
			setSelectedRows(new Set());
		} else {
			const newSelected = new Set(data.map((r) => getRowId(r)));
			setSelectedRows(newSelected);
		}
	};

	const handleBulkDelete = async () => {
		setLoading(true);
		try {
			const rows = data.filter((row) => selectedRows.has(getRowId(row)));
			const result = await deleteTableRows(
				project.project_id,
				project.branch_name,
				tableDefinition.schemaName,
				tableName,
				primaryKeys,
				rows,
			);
			if (!result.success) throw new Error(result.error);

			toast.success(`Deleted ${result.deleted ?? rows.length} rows`);
			setSelectedRows(new Set());
			setDeleteDialogOpen(false);
			fetchTableData();
		} catch (e: unknown) {
			console.error(e);
			toast.error(e instanceof Error ? e.message : String(e));
		} finally {
			setLoading(false);
		}
	};

	const totalPages = Math.max(1, Math.ceil(total / pageSize));

	const commitPageInput = () => {
		const parsed = Number.parseInt(pageInput, 10);
		if (Number.isNaN(parsed)) {
			setPageInput(String(page + 1));
			return;
		}
		const target = Math.min(Math.max(parsed, 1), totalPages);
		setPage(target - 1);
		setPageInput(String(target));
	};

	return (
		<div className="flex h-full flex-col " data-testid="table-viewer">
			{/* Toolbar */}
			<div className="flex items-center justify-between px-3 h-14 border-b gap-2 overflow-scroll">
				<div className="flex items-center gap-2">
					<h3 className="font-semibold text-lg">{tableName}</h3>
					<Badge variant="outline">{total} rows</Badge>
				</div>
				<div className="flex items-center gap-2">
					<FilterBuilder
						columns={tableDefinition.columns}
						onApply={(next) => {
							setFilters(next);
							setPage(0);
						}}
					/>

					<DropdownMenu>
						<DropdownMenuTrigger data-testid="column-visibility-toggle" asChild>
							<Button size="sm" variant="outline">
								<Columns3 />
								Columns
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align="end"
							className="w-48 max-h-96 overflow-auto"
						>
							{tableDefinition.columns.map((col) => (
								<DropdownMenuCheckboxItem
									key={col.name}
									checked={visibleColumns.has(col.name)}
									onCheckedChange={(checked: boolean) => {
										const newSet = new Set(visibleColumns);
										if (checked) newSet.add(col.name);
										else newSet.delete(col.name);
										setVisibleColumns(newSet);
									}}
									data-testid={`toggle-column-${col.name}`}
								>
									{col.name}
								</DropdownMenuCheckboxItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
					<Button
						size="sm"
						className="gap-1"
						onClick={() => {
							setEditRow(null);
							setRowDialogOpen(true);
						}}
						data-testid="add-row-button"
					>
						<Plus className="h-4 w-4" /> New Row
					</Button>
					<div
						className={cn(
							"flex items-center gap-2",
							selectedRows.size === 0 && "hidden",
						)}
						data-testid="bulk-actions"
					>
						<Button
							variant="outline"
							size="sm"
							className="gap-1"
							disabled={selectedRows.size !== 1}
							onClick={() => {
								const row = data.find((r) => selectedRows.has(getRowId(r)));
								setEditRow(row ?? null);
								setRowDialogOpen(true);
							}}
							data-testid="bulk-update-button"
						>
							Edit ({selectedRows.size})
						</Button>
						<Button
							variant="destructive"
							size="sm"
							className="gap-1"
							onClick={() => setDeleteDialogOpen(true)}
							data-testid="bulk-delete-button"
						>
							<Trash className="h-4 w-4" /> Delete ({selectedRows.size})
						</Button>
					</div>
				</div>
			</div>

			{/* Table */}
			<div className="flex-1 overflow-auto bg-muted/5 relative">
				{/* Resize overlay to prevent text selection during resize */}
				{resizing && (
					<div
						className="fixed inset-0 z-50 cursor-col-resize"
						style={{ pointerEvents: "all" }}
					/>
				)}
				<div className="min-w-full inline-block align-middle">
					<div className="border rounded-md m-2 bg-background overflow-x-auto">
						<Table style={{ tableLayout: "fixed", minWidth: "100%" }}>
							<TableHeader
								className="sticky top-0 bg-background z-10"
								data-testid="sticky-header"
							>
								<TableRow>
									<TableHead className="w-10">
										<Checkbox
											checked={
												selectedRows.size === data.length && data.length > 0
											}
											onCheckedChange={handleSelectAll}
											data-testid="select-all-checkbox"
										/>
									</TableHead>
									{getVisibleColumns().map((col) => (
										<TableHead
											key={col.name}
											className="whitespace-nowrap relative group select-none"
											style={{
												width: columnWidths[col.name]
													? `${columnWidths[col.name]}px`
													: "300px",
												minWidth: "200px",
											}}
											data-testid={`column-header-${col.name}`}
											aria-sort={
												sort?.column === col.name
													? sort.order === "asc"
														? "ascending"
														: "descending"
													: "none"
											}
										>
											<div className="flex items-center">
												<button
													type="button"
													className="flex items-center gap-1 cursor-pointer hover:text-primary flex-1 min-w-0 bg-transparent p-0 text-left font-inherit"
													onClick={() => handleSort(col.name)}
													data-testid={`sort-button-${col.name}`}
												>
													<span className="font-medium truncate">
														{col.name}
													</span>
													<span
														className="text-xs text-muted-foreground font-normal ml-1 shrink-0"
														data-testid={`column-type-${col.name}`}
													>
														({col.type})
													</span>
													{col.isPrimaryKey && (
														<span
															className="text-[10px] text-primary font-bold ml-1 border rounded px-1 shrink-0"
															data-testid={`column-constraint-${col.name}`}
														>
															PK
														</span>
													)}
													{sort?.column === col.name ? (
														sort.order === "asc" ? (
															<ArrowUp className="h-3 w-3 shrink-0" />
														) : (
															<ArrowDown className="h-3 w-3 shrink-0" />
														)
													) : (
														<ArrowUpDown className="h-3 w-3 opacity-50 shrink-0" />
													)}
												</button>
												{/* biome-ignore lint/a11y/useSemanticElements: drag handle, not a thematic break */}
												<div
													role="separator"
													aria-orientation="vertical"
													aria-label={`Resize ${col.name}`}
													className={cn(
														"absolute right-0 top-0 h-full w-1 cursor-col-resize bg-border hover:bg-primary transition-colors",
														resizing?.column === col.name
															? "opacity-100 bg-primary"
															: "opacity-0 group-hover:opacity-100",
													)}
													onMouseDown={(e) => handleResizeStart(e, col.name)}
													data-testid={`resize-handle-${col.name}`}
												/>
											</div>
										</TableHead>
									))}
									<TableHead className="w-12.5"></TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{loading && data.length === 0 ? (
									<TableRow>
										<TableCell
											colSpan={tableDefinition.columns.length + 2}
											className="h-24 text-center"
										>
											<Loader2 className="h-6 w-6 animate-spin mx-auto" />
										</TableCell>
									</TableRow>
								) : (
									data.map((row, idx) => (
										<TableRow
											key={getRowId(row)}
											data-testid={`table-row-${idx}`}
										>
											<TableCell>
												<Checkbox
													checked={selectedRows.has(getRowId(row))}
													onCheckedChange={() => handleSelectRow(getRowId(row))}
													data-testid={`row-checkbox-${idx}`}
												/>
											</TableCell>
											{getVisibleColumns().map((col) => {
												const isForeignKey =
													col.name.endsWith("_id") && !col.isPrimaryKey;
												const cellValue = row[col.name];
												return (
													<TableCell
														key={col.name}
														className="whitespace-nowrap truncate"
														style={{
															width: columnWidths[col.name]
																? `${columnWidths[col.name]}px`
																: "300px",
															minWidth: "200px",
															maxWidth: columnWidths[col.name]
																? `${columnWidths[col.name]}px`
																: "500px",
														}}
														title={String(cellValue)}
													>
														{cellValue === null ? (
															<span className="text-muted-foreground italic">
																null
															</span>
														) : isForeignKey ? (
															<a
																href={`/projects/${project.project_id}/${project.branch_name}/studio?table=${col.name.replace("_id", "s")}&id=${cellValue}`}
																className="text-primary hover:underline"
																data-testid={`fk-link-${col.name}`}
															>
																{String(cellValue)}
															</a>
														) : col.type === "timestamptz" ? (
															<span>
																{format(cellValue, "yyyy-MM-dd HH:mm")}
															</span>
														) : (
															String(cellValue)
														)}
													</TableCell>
												);
											})}
											<TableCell>
												<DropdownMenu>
													<DropdownMenuTrigger asChild>
														<Button variant="ghost">
															<MoreHorizontal className="h-4 w-4" />
														</Button>
													</DropdownMenuTrigger>
													<DropdownMenuContent align="end">
														<DropdownMenuItem
															onClick={() => {
																setEditRow(row);
																setRowDialogOpen(true);
															}}
														>
															Edit
														</DropdownMenuItem>
														<DropdownMenuItem
															className="text-destructive"
															onClick={() => {
																setSelectedRows(new Set([getRowId(row)]));
																setTimeout(() => setDeleteDialogOpen(true), 0);
															}}
														>
															Delete
														</DropdownMenuItem>
													</DropdownMenuContent>
												</DropdownMenu>
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>
				</div>
			</div>

			{/* Pagination */}
			<div
				className="flex items-center justify-between p-2 border-t text-sm bg-background px-4 overflow-scroll"
				data-testid="pagination"
			>
				<div className="text-muted-foreground">
					{total === 0
						? "No rows"
						: `Showing ${page * pageSize + 1} to ${Math.min((page + 1) * pageSize, total)} of ${total}`}
				</div>

				<div className="flex gap-1 items-center">
					<Button
						variant="ghost"
						onClick={() => setPage((p) => Math.max(0, p - 1))}
						disabled={page === 0}
					>
						<ChevronLeft className="h-4 w-4" />
					</Button>

					<Input
						className="h-8 w-12 text-center"
						inputMode="numeric"
						aria-label="Page number"
						data-testid="page-input"
						value={pageInput}
						onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ""))}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.currentTarget.blur();
							}
						}}
						onBlur={commitPageInput}
						onFocus={(e) => e.currentTarget.select()}
					/>
					<span className="whitespace-nowrap text-muted-foreground">
						of {totalPages}
					</span>
					<Button
						variant="ghost"
						onClick={() => setPage((p) => p + 1)}
						disabled={(page + 1) * pageSize >= total}
					>
						<ChevronRight className="h-4 w-4" />
					</Button>
				</div>

				<div className="flex items-center gap-2">
					<span className="text-muted-foreground whitespace-nowrap">
						Rows per page
					</span>
					<Select
						value={String(pageSize)}
						onValueChange={(v) => {
							setPageSize(Number(v));
							setPage(0);
						}}
					>
						<SelectTrigger className="h-8 w-20" data-testid="page-size-select">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="10">10</SelectItem>
							<SelectItem value="20">20</SelectItem>
							<SelectItem value="50">50</SelectItem>
							<SelectItem value="100">100</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			<RLSViewer
				project={project}
				tableName={tableName}
				schemaName={tableDefinition.schemaName}
			/>

			{/* Dialogs */}
			<RowDialog
				open={rowDialogOpen}
				onOpenChange={setRowDialogOpen}
				columns={tableDefinition.columns}
				project={project}
				tableName={tableName}
				schemaName={tableDefinition.schemaName}
				onSuccess={fetchTableData}
				row={editRow}
			/>

			<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<DialogContent data-testid="confirm-dialog">
					<DialogHeader>
						<DialogTitle>Confirm Delete</DialogTitle>
						<DialogDescription>
							Are you sure you want to delete {selectedRows.size} row(s)? This
							action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setDeleteDialogOpen(false)}
							data-testid="confirm-dialog-cancel"
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={handleBulkDelete}
							disabled={loading}
							data-testid="confirm-dialog-confirm"
						>
							Delete
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
