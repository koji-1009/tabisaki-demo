import { defineMiddleware, sequence } from "astro:middleware";
import { generateThemeCSS } from "./services/theme.ts";
import { route } from "./shared/lib/route.ts";
import { parseUserPrefs } from "./utils/cookies.ts";

// On-demand responses are private unless the page opted into sharing.
const cachePolicy = defineMiddleware(async (context, next) => {
	const response = await next();
	if (!context.isPrerendered && !response.headers.has("Cache-Control")) {
		response.headers.set("Cache-Control", "private, no-store");
	}
	// Astro's route cache never stores anything but a 200: redirects and errors depend on more than the URL.
	if (context.cache?.enabled && response.status !== 200) {
		context.cache.set(false);
	}
	return response;
});

const preferences = defineMiddleware(async (context, next) => {
	if (context.routePattern === "/_actions/[...path]") return next();

	const prefs = parseUserPrefs(context.request.headers.get("cookie"));
	const isOnboarding = context.routePattern === "/onboarding";
	const hasOnboarded = prefs?.onboarded === true;

	// The error page renders for everyone: redirecting it would loop when /onboarding itself fails
	if (context.routePattern !== "/500") {
		if (!hasOnboarded && !isOnboarding) {
			return context.redirect(route(["onboarding"]));
		}
		if (hasOnboarded && isOnboarding) {
			return context.redirect(route(["search"]));
		}
	}

	// Inject theme CSS into locals (default theme when no prefs yet)
	const color = prefs?.color ?? "#6750A4";
	const tone = prefs?.tone ?? "vibrant";
	context.locals.themeCSS = generateThemeCSS(color, tone);

	return next();
});

export const onRequest = sequence(cachePolicy, preferences);
