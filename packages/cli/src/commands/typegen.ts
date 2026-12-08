import { select } from "@inquirer/prompts";
import type { GenerateDatabaseTypesLanguageEnum } from "@omnibase/core-js";
import type { Command } from "commander";
import { DatabaseMigrationService } from "../services/db/migrate";
import { selectEnvironment } from "../utils/environment";
import { logger } from "../utils/logger";

export function addTypegenCommands(program: Command): void {
	const service = new DatabaseMigrationService();

	program
		.command("typegen")
		.summary("Generate types from the database schema")
		.description(
			"Generate a typed client from the database schema for one of " +
				"`typescript`, `go`, or `swift`.\n\n" +
				"The target language is chosen with `-l, --language` or an interactive " +
				"prompt. `-s, --schema` selects the comma-separated schemas to include " +
				"(default `public`).\n\n" +
				"Output is written to `omnibase/db/types/` — `omnibase.ts` for " +
				"TypeScript, `omnibase.go` for Go, and `Omnibase.swift` for Swift.\n\n" +
				"Before: the database must be running and reachable locally.\n\n" +
				"```bash\n" +
				"omnibase typegen\n" +
				"omnibase typegen --language typescript\n" +
				"omnibase typegen -l go --schema public,analytics\n" +
				"```",
		)
		.option(
			"-s, --schema <schemas>",
			"Comma-separated list of schemas to include",
			"public",
		)
		.option(
			"-l, --language <language>",
			"Target language: typescript, go, swift",
		)
		.action(async (options) => {
			const env = await selectEnvironment("local");
			const validLanguages: GenerateDatabaseTypesLanguageEnum[] = [
				"typescript",
				"go",
				"swift",
			];

			let language: GenerateDatabaseTypesLanguageEnum;
			if (options.language) {
				language = options.language as GenerateDatabaseTypesLanguageEnum;
				if (!validLanguages.includes(language)) {
					throw new Error(
						`Unsupported language: ${language}. Supported: ${validLanguages.join(", ")}`,
					);
				}
			} else {
				language = await select({
					message: "Select target language:",
					choices: validLanguages.map((lang) => ({
						name: lang,
						value: lang,
					})),
				});
			}

			const defaultOutputs: Record<GenerateDatabaseTypesLanguageEnum, string> =
				{
					typescript: "omnibase/db/types/omnibase.ts",
					go: "omnibase/db/types/omnibase.go",
					swift: "omnibase/db/types/Omnibase.swift",
				};

			logger.start(`Generating ${language} types...`);
			logger.log(`   Schemas: ${options.schemas}`);

			await service.typegen(
				env,
				language,
				options.schemas,
				defaultOutputs[language],
			);
		});
}
