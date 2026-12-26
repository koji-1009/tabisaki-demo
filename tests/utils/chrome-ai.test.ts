import { afterEach, describe, expect, it, vi } from "vitest";
import { checkAvailability, createSession } from "../../src/utils/chrome-ai.ts";

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("checkAvailability", () => {
	it("returns no-api when LanguageModel is missing", async () => {
		expect(await checkAvailability()).toBe("no-api");
	});

	it.each(["available", "downloadable", "downloading", "unavailable"])(
		"passes through %s",
		async (status) => {
			vi.stubGlobal("LanguageModel", { availability: async () => status });
			expect(await checkAvailability()).toBe(status);
		},
	);

	it("returns unavailable when the check rejects", async () => {
		vi.stubGlobal("LanguageModel", {
			availability: async () => {
				throw new Error("not allowed");
			},
		});
		expect(await checkAvailability()).toBe("unavailable");
	});
});

describe("createSession", () => {
	it("sends the system prompt as the first initial prompt", async () => {
		const create = vi.fn(async (_options: LanguageModelCreateOptions) => ({}));
		vi.stubGlobal("LanguageModel", { create });
		const { signal } = new AbortController();

		await createSession("Be helpful.", { signal });

		const options = create.mock.calls[0][0];
		expect(options.initialPrompts).toEqual([
			{ role: "system", content: "Be helpful." },
		]);
		expect(options.signal).toBe(signal);
	});

	it("uses the same model options as the availability check", async () => {
		const availability = vi.fn(
			async (_options: LanguageModelCreateCoreOptions) => "available",
		);
		const create = vi.fn(async (_options: LanguageModelCreateOptions) => ({}));
		vi.stubGlobal("LanguageModel", { availability, create });

		await checkAvailability();
		await createSession("", { signal: new AbortController().signal });

		expect(create.mock.calls[0][0]).toMatchObject(
			availability.mock.calls[0][0],
		);
	});

	it("reports download progress", async () => {
		vi.stubGlobal("LanguageModel", {
			create: async (options: LanguageModelCreateOptions) => {
				const monitor = new EventTarget();
				options.monitor?.(monitor as CreateMonitor);
				monitor.dispatchEvent(
					Object.assign(new Event("downloadprogress"), { loaded: 0.5 }),
				);
				return {};
			},
		});
		const onProgress = vi.fn();

		await createSession("", {
			signal: new AbortController().signal,
			onProgress,
		});

		expect(onProgress).toHaveBeenCalledWith(0.5);
	});
});
