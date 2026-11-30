import { describe, expect, test } from "bun:test";
import {
	type AppliedRevision,
	ROLLBACK_ALL,
	rollbackSteps,
	rollbackVersions,
} from "./migrate";

const revisions = (...versions: string[]): AppliedRevision[] =>
	versions.map((version) => ({
		version,
		description: version,
		type: "execute",
		applied: 1,
		total: 1,
	}));

describe("rollbackVersions", () => {
	test("returns versions in applied order", () => {
		expect(rollbackVersions(revisions("100", "200", "300"))).toEqual([
			"100",
			"200",
			"300",
		]);
	});

	test("excludes the Atlas baseline", () => {
		const applied = revisions("100", "200");
		applied.unshift({
			version: "100",
			description: "baseline",
			type: "baseline",
			applied: 0,
			total: 0,
		});
		expect(rollbackVersions(applied)).toEqual(["100", "200"]);
	});

	test("does not mutate the caller's list", () => {
		const applied = revisions("100", "200");
		rollbackVersions(applied);
		expect(applied.map((r) => r.version)).toEqual(["100", "200"]);
	});
});

describe("rollbackSteps", () => {
	test("rollback-all rolls back every applied migration", () => {
		expect(rollbackSteps(["100", "200", "300"], ROLLBACK_ALL)).toBe(3);
	});

	test("rollback-all on a single migration rolls back that one", () => {
		expect(rollbackSteps(["100"], ROLLBACK_ALL)).toBe(1);
	});

	test("rolling back to the oldest target undoes everything newer", () => {
		expect(rollbackSteps(["100", "200", "300"], "100")).toBe(2);
	});

	test("rolling back to a middle target undoes only newer ones", () => {
		expect(rollbackSteps(["100", "200", "300"], "200")).toBe(1);
	});

	test("unknown selection yields zero steps", () => {
		expect(rollbackSteps(["100", "200"], "999")).toBe(0);
	});
});
