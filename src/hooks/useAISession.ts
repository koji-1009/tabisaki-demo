import { useEffect, useState } from "react";
import {
	checkAvailability,
	createSession,
	SYSTEM_PROMPT,
} from "../utils/chrome-ai.ts";

type SessionState =
	| { status: "loading" | "no-api" | "unavailable" | "error" }
	// The model needs a download, which only a user action may start
	| { status: "downloadable"; start: () => void }
	| { status: "downloading"; progress: number }
	| { status: "available"; session: LanguageModel };

export function useAISession(): SessionState {
	const [state, setState] = useState<SessionState>({ status: "loading" });

	useEffect(() => {
		const controller = new AbortController();
		const { signal } = controller;
		let session: LanguageModel | undefined;

		const update = (next: SessionState) => {
			if (!signal.aborted) setState(next);
		};

		const create = async (onProgress?: (loaded: number) => void) => {
			try {
				const created = await createSession(SYSTEM_PROMPT, {
					signal,
					onProgress,
				});
				if (signal.aborted) {
					created.destroy();
					return;
				}
				session = created;
				update({ status: "available", session: created });
			} catch {
				update({ status: "error" });
			}
		};

		const start = () => {
			update({ status: "downloading", progress: 0 });
			create((progress) => update({ status: "downloading", progress }));
		};

		const init = async () => {
			const availability = await checkAvailability();
			if (signal.aborted) return;

			if (availability === "available") {
				await create();
			} else if (
				availability === "downloadable" ||
				availability === "downloading"
			) {
				update({ status: "downloadable", start });
			} else {
				update({ status: availability });
			}
		};
		init();

		return () => {
			controller.abort();
			session?.destroy();
		};
	}, []);

	return state;
}
