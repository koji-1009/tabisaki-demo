import { generateThemeCSS } from "../services/theme.ts";
import { TONE_KEYS, type ToneKey } from "../types/index.ts";

/** The checked ColorPicker and TonePicker radios of a form. Null when either has none. */
export function readTheme(
	form: HTMLFormElement,
): { color: string; tone: ToneKey } | null {
	const data = new FormData(form);
	const color = data.get("color");
	const tone = TONE_KEYS.find((key) => key === data.get("tone"));
	return typeof color === "string" && tone ? { color, tone } : null;
}

export function applyTheme(color: string, tone: ToneKey): void {
	const css = generateThemeCSS(color, tone);
	let el = document.getElementById("dynamic-theme");
	if (!el) {
		el = document.createElement("style");
		el.id = "dynamic-theme";
		document.head.appendChild(el);
	}
	el.textContent = css;
}
