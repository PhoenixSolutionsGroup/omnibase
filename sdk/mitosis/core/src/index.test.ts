import { expect, test } from "bun:test";
import { buttonVariants, cn } from "./index";

test("cn keeps non-conflicting classes and lets the later one win", () => {
	expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
});

test("cn drops falsy values", () => {
	expect(cn("px-2", false, undefined, "py-1")).toBe("px-2 py-1");
});

test("buttonVariants applies the default variant and size", () => {
	const classes = buttonVariants().split(" ");
	expect(classes).toContain("bg-primary");
	expect(classes).toContain("h-8");
	expect(classes).toContain("inline-flex");
});

test("buttonVariants applies outline and sm", () => {
	const classes = buttonVariants({ variant: "outline", size: "sm" }).split(" ");
	expect(classes).toContain("border");
	expect(classes).toContain("h-7");
	expect(classes).not.toContain("bg-primary");
});

test("cn merges a button className over the size padding", () => {
	const classes = cn(buttonVariants({ className: "px-8" })).split(" ");
	expect(classes).toContain("px-8");
	expect(classes).not.toContain("px-2.5");
});
