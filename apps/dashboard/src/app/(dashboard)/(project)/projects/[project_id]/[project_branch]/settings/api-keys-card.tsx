"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/copy-button";
import { RevealButton } from "@/components/reveal-button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import type { Project } from "../dashboard/project-provisioning-dashboard";
import { fetchAPIServiceKey } from "../settings/actions";

interface ApiKeysCardProps {
	project: Project;
}

interface KeyItem {
	label: string;
	value: string | null | undefined;
	sensitive?: boolean;
	encryptedField?: "api_service_key";
}

export function ApiKeysCard({ project }: ApiKeysCardProps) {
	const [revealedSecrets, setRevealedSecrets] = useState<Set<string>>(
		new Set(),
	);
	const [decryptedValues, setDecryptedValues] = useState<Map<string, string>>(
		new Map(),
	);
	const [loadingSecrets, setLoadingSecrets] = useState<Set<string>>(new Set());
	const [errors, setErrors] = useState<Map<string, string>>(new Map());

	const toggleReveal = async (key: string, encryptedField?: string) => {
		const isCurrentlyRevealed = revealedSecrets.has(key);

		if (isCurrentlyRevealed) {
			setRevealedSecrets((prev) => {
				const newSet = new Set(prev);
				newSet.delete(key);
				return newSet;
			});
			return;
		}

		if (decryptedValues.has(key)) {
			setRevealedSecrets((prev) => {
				const newSet = new Set(prev);
				newSet.add(key);
				return newSet;
			});
			return;
		}

		if (!encryptedField) {
			return;
		}

		setLoadingSecrets((prev) => new Set(prev).add(key));
		setErrors((prev) => {
			const newMap = new Map(prev);
			newMap.delete(key);
			return newMap;
		});

		try {
			let result:
				| {
						success: boolean;
						error?: string;
						apiServiceKey?: string;
				  }
				| undefined;

			if (encryptedField === "api_service_key") {
				result = await fetchAPIServiceKey(project.id);
				if (result?.success && result.apiServiceKey) {
					const value = result.apiServiceKey;
					setDecryptedValues((prev) => new Map(prev).set(key, value));
				}
			}

			if (result?.success) {
				setRevealedSecrets((prev) => {
					const newSet = new Set(prev);
					newSet.add(key);
					return newSet;
				});
			} else if (result?.error) {
				const errorMessage = result.error;
				setErrors((prev) => new Map(prev).set(key, errorMessage));
				toast.error(errorMessage);
			}
		} catch (_error) {
			const errorMessage = "Failed to decrypt secret";
			setErrors((prev) => new Map(prev).set(key, errorMessage));
			toast.error(errorMessage);
		} finally {
			setLoadingSecrets((prev) => {
				const newSet = new Set(prev);
				newSet.delete(key);
				return newSet;
			});
		}
	};

	const keys: KeyItem[] = [
		{
			label: "API Service Key",
			value: project.api_service_key_encrypted,
			sensitive: true,
			encryptedField: "api_service_key",
		},
	];

	return (
		<Card>
			<CardHeader>
				<div>
					<CardTitle>API Keys</CardTitle>
					<CardDescription>View your project's API keys</CardDescription>
				</div>
			</CardHeader>
			<CardContent>
				<div className="space-y-4">
					{keys.map((item) => {
						const secretKey = item.label;
						const isRevealed = revealedSecrets.has(secretKey);
						const isLoading = loadingSecrets.has(secretKey);
						const error = errors.get(secretKey);
						const decryptedValue = decryptedValues.get(secretKey);

						let displayValue = item.value;
						if (item.sensitive && item.value) {
							if (isLoading) {
								displayValue = "Decrypting...";
							} else if (error) {
								displayValue = `Error: ${error}`;
							} else if (isRevealed && decryptedValue) {
								displayValue = decryptedValue;
							} else if (!isRevealed) {
								displayValue = "••••••••••••••••";
							}
						}

						return (
							<div
								key={item.label}
								className="flex items-start justify-between gap-4 rounded-lg border p-3"
							>
								<div className="min-w-0 flex-1">
									<p className="text-xs font-medium text-muted-foreground">
										{item.label}
									</p>
									<p
										className={`mt-1 font-mono text-sm break-all ${
											error ? "text-destructive" : ""
										}`}
									>
										{displayValue || "Not yet provisioned"}
									</p>
								</div>
								<div className="flex shrink-0 gap-2">
									{item.sensitive && item.value && (
										<RevealButton
											isRevealed={isRevealed}
											isLoading={isLoading}
											onToggle={() =>
												toggleReveal(secretKey, item.encryptedField)
											}
										/>
									)}
									<CopyButton
										value={
											item.sensitive && isRevealed && decryptedValue
												? decryptedValue
												: item.value
										}
										label={item.label}
										disabled={item.sensitive && !isRevealed}
									/>
								</div>
							</div>
						);
					})}
				</div>
			</CardContent>
		</Card>
	);
}
