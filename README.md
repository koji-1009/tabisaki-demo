# たびさき (tabisaki-demo)

Astro 7 (SSR) + React 19 (Islands Architecture) の実装デモ。

日本の都道府県を探すアプリを題材に、以下の技術要素を検証しています。

## 検証ポイント

* **Astro Islands** — React island はチャットだけ（`client:load` で hydrate）。ナビゲーションと検索は純 HTML、オンボーディング・設定・行きたいリストは `.astro` + `<script>`
* **MD3 ダイナミックテーマ** — `@material/material-color-utilities` で SSR 時に CSS 変数を生成・注入（FOUC なし）
* **Chrome built-in AI** — Prompt API によるブラウザ内 LLM チャット。非対応ブラウザではガイド付き発見フローにフォールバック
* **Cookie ベースのセッション** — ユーザー設定をクッキーに保存し、Middleware で SSR に反映
* **Zod バリデーション** — API ルートで共有定数から派生したスキーマによる入力検証

## 技術スタック

| カテゴリ          | 技術                                         |
| ------------- | ------------------------------------------ |
| フレームワーク       | Astro 7 (SSR) + React 19 (Islands)         |
| テーマ           | `@material/material-color-utilities` (MD3) |
| アニメーション       | CSS transitions + `@starting-style`        |
| バリデーション       | Zod                                        |
| lint / format | Biome 2.x                                  |
| テスト           | Vitest                                     |
| 言語            | TypeScript 7                               |
| 要素参照          | starbind                                   |
| デプロイ          | Cloudflare Workers (`cf` CLI)              |

## セットアップ

```bash
# Node.js 26（.node-version 参照）と pnpm（バージョンは package.json の packageManager で固定）が必要
pnpm install
pnpm dev
```

## コマンド

```bash
pnpm dev        # 開発サーバー起動
pnpm build      # プロダクションビルド
pnpm preview    # ビルド結果のプレビュー
pnpm run deploy # Cloudflare Workers へデプロイ
pnpm check      # Biome lint チェック
pnpm typecheck  # 型チェック（.astro を含む）
pnpm format     # Biome で自動フォーマット
pnpm test       # テスト実行
pnpm test:watch # テスト（ウォッチモード）
```

## ライセンス

MIT
