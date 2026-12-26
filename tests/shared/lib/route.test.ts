import { describe, expect, it } from "vitest";
import { route } from "../../../src/shared/lib/route.ts";

describe("route", () => {
	it("builds targets without a trailing slash", () => {
		expect(route([])).toBe("/");
		expect(route(["search"])).toBe("/search");
		expect(route(["prefecture", "tokyo"])).toBe("/prefecture/tokyo");
	});

	it("escapes query values and omits an empty query", () => {
		expect(route(["search"], { search: { q: "海&region=x" } })).toBe(
			"/search?q=%E6%B5%B7%26region%3Dx",
		);
		expect(route(["search"], { search: {} })).toBe("/search");
	});

	it("rejects segments that could leave the route", () => {
		for (const segment of ["", ".", "..", "a/b", "a\\b", "%2e", "http:"]) {
			expect(() => route(["prefecture", segment])).toThrow(TypeError);
		}
	});
});
