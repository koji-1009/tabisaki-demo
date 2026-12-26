# tabisaki-demo

Japanese prefecture discovery app built with Astro (SSR) + React (chat island).

## Tech Stack

- **Runtime / package manager**: Node.js 26 (`.node-version`), pnpm 12 (`packageManager`)
- **Framework**: Astro 7 (SSR mode, `output: 'server'`)
- **Interactive UI**: `.astro` + `<script>`; React 19 for the chat island only
- **Theming**: `@material/material-color-utilities` (MD3 dynamic theming)
- **Browser LLM**: Chrome built-in AI (Prompt API) — progressive enhancement
- **Data**: Local JSON
- **Storage**: Cookies + localStorage
- **Element references**: `starbind` — component `<script>`s get typed elements from `starbind:<path>` instead of `querySelector`
- **Language**: TypeScript 7 (strict, minimal config; `.astro` files via `@astrojs/ts-content-mapper`)
- **Linting/Formatting**: Biome 2.x (no ESLint, no Prettier)
- **Testing**: Vitest

## Commands

- `pnpm dev` — Start dev server (`cf dev`)
- `pnpm build` — Production build (`cf build`, output in `.cloudflare/output`)
- `pnpm preview` — Preview production build on workerd
- `pnpm run deploy` — Build and deploy to Workers (`pnpm deploy` without `run` is a pnpm built-in)
- `pnpm check` — Biome check
- `pnpm typecheck` — Type check, including `.astro`
- `pnpm format` — Format with Biome
- `pnpm test` — Run tests once
- `pnpm test:watch` — Watch mode tests

## Architecture Principles

- **CRZ / Sieve**: Implementation and styling follow the `crz` plugin (`/crz:crz`, `/crz:sieve`), enabled in `.claude/settings.json`.
- **Astro islands**: Chat is the only island. Onboarding, settings, and wishlist keep their state in native form controls and localStorage, wired by component `<script>`s. SSR for everything else.
- **MPA navigation**: Plain page loads. No `<ClientRouter />`.
- **Site-root targets**: Built with `route()` (`src/shared/lib/route.ts`), never written as literal paths. `trailingSlash: "never"`.
- **Cache policy**: Middleware sets `Cache-Control: private, no-store` on every on-demand response.
- **Service layer**: `src/services/` abstracts data access.
- **Cookie-first session**: `user_prefs` cookie stores color/tone/onboarded.
- **Theme in SSR**: Middleware reads cookie -> generates CSS vars -> injects into HTML. Default theme generated even without cookie (ensures dark mode works on first visit). No FOUC.
- **Chrome AI as progressive enhancement**: Chat works only in desktop Chrome 148+ on supported hardware. Fallback to guided discovery. Types come from `@types/dom-chromium-ai`. A model download starts only from a user click (user activation).

## Navigation Structure

- **Header**: App logo ("たびさき") + nav links (さがす, 発見, 行きたい, 設定). Hidden during onboarding.
- **No footer nav** — all navigation is in the header (pure HTML `<a>` tags, zero JS)
- **Chat**: Accessible from discover page ("AIチャットで相談する" link), not in header nav

## Chat Flow

1. User describes travel preferences in natural language
2. AI identifies matching activities (ocean, mountains, food, temples, onsen, urban)
3. AI outputs `[activities:ocean,food]` tags + prefecture suggestions with 【】
4. UI extracts activities and shows "この条件で探す" link to `/discover?activities=...`
5. Discover page accepts `?activities=` query param for pre-selected filters

## MD3 Theme Variants

Tone picker maps to proper MD3 DynamicScheme variants (no hacks):
- **vibrant**: `SchemeVibrant` — maxes out colorfulness
- **calm**: `SchemeTonalSpot` — default Material You, balanced
- **monochrome**: `SchemeMonochrome` — fully grayscale
- **pastel**: `SchemeNeutral` — near grayscale, naturally soft/muted

## MD3 Color Roles

- **primary / on-primary**: Main CTA buttons (送信, 次へ), user chat bubbles
- **secondary-container / on-secondary-container**: Selection chips, suggestion cards, filter chips
- **tertiary / on-tertiary**: Accent actions (行きたいボタン, discover遷移リンク, マッチ度スコア)
- **surface-container-***: Card backgrounds, input fields
- **error**: Destructive actions (リストから外す, リセット)
- **Important**: All interactive elements (buttons, cards) MUST set `color` with appropriate `on-*` role — browser default button text color breaks in dark mode

## Conventions

- All UI text in Japanese
- Prefecture data has both Japanese and English names
- Animations: 200-300ms transitions (snappy for mobile)
- No CSS framework — CSS custom properties from MD3 tokens
- No path aliases — use relative imports
- Images: placeholder solid color cards with prefecture name (for now)
- IME support: Always check `isComposing` on Enter key handlers
- `ACTIVITY_IDS` / `REGION_IDS` constants in `src/types/index.ts` — single source of truth, types derived via `typeof`
- API validation (Zod) schemas derive from these shared constants — never duplicate enum values
- ErrorBoundary wraps the chat island (`ChatPage.tsx`)
- Styles are CSS Modules, one per component; no `<style>` in `.astro` files. Global reset in `src/styles/global.css`
- Wishlist readers subscribe to localStorage with `subscribeWishlist` and re-read it on every change — never keep a copy

## Deployment

- **Target**: Cloudflare Workers (SSR)
- **Adapter**: `@astrojs/cloudflare` (v15+)
- **CLI / config**: `cf` with `cloudflare.config.ts` (no Wrangler). Sessions and image transforms are off, so no KV or Images binding is provisioned
- **CI**: GitHub Actions (lint, type check, test, build, deploy dry run)
- **Deploy**: Workers Builds on push to main — build `pnpm build`, deploy `pnpm cf deploy --prebuilt`, preview `pnpm cf previews deploy`

## Known Issues

- `@material/material-color-utilities` has broken ESM exports — requires `vite.ssr.noExternal` in astro.config.mjs and `server.deps.inline` in vitest.config.ts

## Project Structure

```
src/
  middleware.ts          — Cookie check, redirect, theme injection
  layouts/Layout.astro   — Base layout with header nav + MD3 CSS vars
  pages/                 — Astro pages + API routes
  components/            — `.astro` components + the React chat island (chat, shared/ErrorBoundary)
  shared/lib/route.ts    — Site-root target builder
  styles/                — Global reset + shared page styles
  services/              — Data access layer
  data/                  — Static JSON (prefectures, activities)
  types/index.ts         — Shared TypeScript types + ACTIVITY_IDS
  utils/                 — Cookie helpers, Chrome AI wrapper, theme application
  hooks/                 — Custom React hooks (useAISession)
tests/                   — Vitest tests (mirrors src structure)
```
