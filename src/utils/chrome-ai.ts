// Chrome built-in AI (Prompt API)
// API reference: https://developer.chrome.com/docs/ai/prompt-api

export type AIStatus = Availability | "no-api";

// availability() and create() must receive the same options.
// Inputs are in English (system prompt) and Japanese (user messages).
const MODEL_OPTIONS: LanguageModelCreateCoreOptions = {
	expectedInputs: [{ type: "text", languages: ["en", "ja"] }],
	expectedOutputs: [{ type: "text", languages: ["ja"] }],
};

export async function checkAvailability(): Promise<AIStatus> {
	if (typeof LanguageModel === "undefined") return "no-api";
	try {
		return await LanguageModel.availability(MODEL_OPTIONS);
	} catch {
		return "unavailable";
	}
}

/**
 * Creates a session, downloading the model first when needed.
 * A download requires user activation, so call this from a click handler
 * unless the availability is "available".
 */
export function createSession(
	systemPrompt: string,
	options: {
		signal: AbortSignal;
		/** Receives the download progress from 0 to 1. */
		onProgress?: (loaded: number) => void;
	},
): Promise<LanguageModel> {
	return LanguageModel.create({
		...MODEL_OPTIONS,
		initialPrompts: [{ role: "system", content: systemPrompt }],
		signal: options.signal,
		monitor(m) {
			m.addEventListener("downloadprogress", (e) => {
				options.onProgress?.(e.loaded);
			});
		},
	});
}

export const SYSTEM_PROMPT = `You are a Japan travel advisor. Help users find prefectures matching their interests.

Available activities:
- ocean: beaches, coastal scenery (海)
- mountains: hiking, nature (山)
- food: local cuisine (グルメ)
- temples: temples, shrines, castles, history (寺社仏閣)
- onsen: hot springs (温泉)
- urban: city walks, shopping (街歩き)

Rules:
1. Always respond in Japanese.
2. Identify which activities match the user's message, then suggest 1-3 prefectures. Always do BOTH together.
3. Wrap every prefecture name in 【】 markers (e.g. 【北海道】). This is required for the UI to work.
4. Give a brief reason for each prefecture, mentioning specific dishes or spots from reference data when available.
5. If the user is vague, ask one clarifying question. Do not output recommendations until activities are clear.
6. CRITICAL: End every recommendation with [activities:ocean,food] tag listing the matched IDs. Never skip this.

Example:
User: 海が綺麗なところで美味しいものも食べたい
Assistant: 海と食を楽しめる場所ですね！

・【沖縄県】— 慶良間諸島の透明な海と、ゴーヤチャンプルーや沖縄そば
・【静岡県】— 駿河湾の桜エビのかき揚げと三保松原の絶景
・【長崎県】— 五島列島の美しい海と本場のちゃんぽん

[activities:ocean,food]`;
