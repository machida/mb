# リポジトリガイドライン

## 構成

- マチダのブログ。Astro + TypeScriptで静的生成し、Cloudflare WorkersのStatic Assetsに配信する。
- 記事編集はPages CMS。Rails、DB、独自管理者認証、Kamalは使用しない。
- `AGENTS.md` はこのファイルへのシンボリックリンク。編集は `CLAUDE.md` のみ。
- 作業前にこのファイルを読む。変更は専用ブランチで行い、mainへ直接コミットしない。
- 作業前後に `git pull --rebase origin main` を実行し、未コミットの作業や別ブランチを壊さない。

## ディレクトリ

- `src/pages/`: 静的ページ・RSS・サイトマップ。
- `src/layouts/`, `src/components/`, `src/styles/`: 公開画面。
- `content/articles/`: 本番記事。テスト・サンプル記事は入れない。
- `src/data/site.json`: サイト設定。
- `static/media/`: Pages CMSからアップロードした画像。ここはGit管理する。
- `tests/fixtures/`: テスト専用記事。本番成果物に混入させない。
- `docs/`: 編集ガイド・公開手順・移行状況。
- 旧Railsの `storage/`, `public/uploads/`, `vendor/`, `Materials/`, `_untrack/` はローカルに残っていても編集・コミットしない。

## コンテンツと安全性

- 記事URLは `/article/数字`。`articleId` とファイル名を一致させ、作成後は変更しない。
- 下書きはページ・一覧・アーカイブ・RSS・サイトマップの全てから除外する。
- MarkdownはHTMLをサニタイズする。秘密値はリポジトリ・ログ・静的成果物に入れない。
- 下書きをGit上でも秘密にしたい場合はprivateリポジトリを使用する。draftはWebサイトの公開制御であり、Git履歴のアクセス制御ではない。
- `static/` だけを公開する。旧 `public/` をビルド対象に戻さない。

## コマンドと検証

```sh
npm ci
npm run dev
npm run check
npm run lint
npm test
npm run test:site
npm run build
npm audit
```

- 新機能・バグ修正には意味のある成功・失敗ケースを追加する。
- UI変更はPC・モバイルの実描画を確認する。ビルド成功だけでは確認完了にしない。
- テスト用の記事・ブラウザーのキャプチャは `.test-dist/` / `artifacts/` に出力し、本番コンテンツへ追加しない。
- 依存更新時は `npm audit` を実行する。
- push前に上記check・lint・test・test:site・buildを通す。

## 実装とGit

- JavaScript / TypeScript / Astro / CSSはPrettierで整形。2スペース、単一引用符、末尾カンマ。
- 1ファイル200行以下を目安に責務を分ける。
- Conventional Commitsで進捗ごとにコミットする。
- PRには変更理由、検証結果、UI変更のスクリーンショットまたは確認記録、設定変更を記載する。
- 判断理由・未完了事項・検証結果は作業中に `docs/` へ記録する。秘密値は記録せず、ローカル検証と本番確認を区別する。
- 仕様・運用変更時はREADME、CLAUDE.md（AGENTS.mdは同リンク）、関連docsを更新する。

## Cloudflareと公開

- `cf` CLIを使う。Wrangler設定を追加しない。コマンドは `cf cli search` と `cf schema` / `--help` で確認する。
- `npm run build` → `npx cf deploy dist`。`cloudflare.config.ts` が設定元。
- DNS・カスタムドメインの切替はプレビュー確認後に行う。既存VPSを停止・削除しない。
- Cloudflare WorkersとPages CMSは別サービス。Cloudflare Pagesは使用しない。
- 本番公開の成功はデプロイ結果と実URLの応答で確認し、PR作成やローカルビルドと区別する。
- 公開サイトの基準URLは `https://mxchida.com`。変更時はAstro設定・RSS・サイトマップ・robotsを揃える。
