"use client";

import { Lock, LockOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface SchemaTable {
	name: string;
	hasRlsPolicies?: boolean;
}

interface SchemaBrowserProps {
	schemas: Record<string, SchemaTable[]>;
	onSelectTable: (tableName: string, schemaName: string) => void;
	selectedTable: string | null; // format: "schema.table"
}

export function SchemaBrowser({
	schemas,
	onSelectTable,
	selectedTable,
}: SchemaBrowserProps) {
	const schemaNames = Object.keys(schemas);
	const defaultSchema = schemaNames.includes("public")
		? "public"
		: schemaNames[0] || "";
	const [selectedSchema, setSelectedSchema] = useState(defaultSchema);

	useEffect(() => {
		const schemaNames = Object.keys(schemas);

		if (!schemaNames.includes(selectedSchema)) {
			const nextSchema = schemaNames.includes("public")
				? "public"
				: schemaNames[0] || "";

			setSelectedSchema(nextSchema);
			return;
		}

		const tables = schemas[selectedSchema] || [];

		const isSelectionValid =
			selectedTable !== null &&
			tables.some((t) => `${selectedSchema}.${t.name}` === selectedTable);

		if (!isSelectionValid && tables.length > 0) {
			onSelectTable(tables[0].name, selectedSchema);
		}
	}, [schemas, selectedSchema, selectedTable, onSelectTable]);

	const tables = schemas[selectedSchema] || [];

	const handleMobileSelect = (value: string) => {
		const tableName = value.slice(selectedSchema.length + 1);
		onSelectTable(tableName, selectedSchema);
	};

	return (
		<div
			className="flex h-full flex-col bg-muted/10"
			data-testid="schema-browser"
		>
			<div className="flex items-center justify-center px-3 h-14 border-b">
				<Select value={selectedSchema} onValueChange={setSelectedSchema}>
					<SelectTrigger className="h-8 w-full">
						<SelectValue placeholder="Select schema" />
					</SelectTrigger>
					<SelectContent>
						{schemaNames.map((schema) => (
							<SelectItem key={schema} value={schema}>
								{schema}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>
			<div className="block md:hidden p-2">
				<Select
					value={selectedTable ?? undefined}
					onValueChange={handleMobileSelect}
				>
					<SelectTrigger
						className="h-8 w-full"
						data-testid="table-select-mobile"
					>
						<SelectValue placeholder="Select table" />
					</SelectTrigger>
					<SelectContent>
						{tables.map((table) => (
							<SelectItem
								key={table.name}
								value={`${selectedSchema}.${table.name}`}
							>
								<span className="flex items-center">
									{table.hasRlsPolicies ? (
										<Lock className="mr-2 h-3 w-3 shrink-0 text-success! stroke-success!" />
									) : (
										<LockOpen className="mr-2 h-3 w-3 shrink-0 text-warning! stroke-warning!" />
									)}
									<span className="truncate">{table.name}</span>
								</span>
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>
			<div className="flex-1 overflow-auto p-2 hidden md:block">
				<div
					className="space-y-1"
					data-testid={`schema-group-${selectedSchema}`}
				>
					{tables.map((table) => (
						<Button
							key={table.name}
							variant={
								selectedTable === `${selectedSchema}.${table.name}`
									? "secondary"
									: "ghost"
							}
							size="sm"
							className={cn(
								"w-full justify-start h-8 font-normal",
								selectedTable === `${selectedSchema}.${table.name}` &&
									"bg-secondary text-secondary-foreground",
							)}
							onClick={() => onSelectTable(table.name, selectedSchema)}
							data-testid={`table-item-${selectedSchema}-${table.name}`}
						>
							{table.hasRlsPolicies ? (
								<Lock className="mr-2 h-4 w-4 text-green-500" />
							) : (
								<LockOpen className="mr-2 h-4 w-4 text-yellow-500" />
							)}
							<span className="truncate">{table.name}</span>
						</Button>
					))}
				</div>
			</div>
		</div>
	);
}
