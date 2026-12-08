# マチダのブログ

Astroで静的HTMLを生成し、Cloudflare WorkersのStatic Assetsで配信します。記事編集はPages CMS。Rails、DB、独自ログイン、Kamalは使用しません。

## 開発

Node.jsは `.node-version` を使用します。

```sh
npm ci
npm run dev
```

- `npm run check`: Astro / TypeScript検査
- `npm run lint`: 整形の確認
- `npm test`: 公開範囲と記事番号のユニットテスト
- `npm run test:site`: テスト専用記事でビルドし、下書き非公開・URL・RSS・安全なMarkdownを検証
- `npm run build`: 本番記事で `dist/` を生成
- `npm run preview`: ビルド結果の確認

## コンテンツ

記事は `content/articles/123.md` に保存し、URLは `/article/123`。タイトル変更でURLは変わりません。新規作成時は重複しない記事番号を指定します。ファイル名と記事番号の不一致・重複はビルドエラーにします。初期状態では記事0件です。

`draft: true` またはdraft省略の記事は公開しません。日付は表示と並べ替えのための項目です。日時による自動予約公開はありません。公開するには下書きをオフにして保存してください。

Pages CMS設定は `.pages.yml`。記事、画像、サイト名、説明、プロフィールを編集できます。画像は `static/media/` に保存します。旧Railsの `public/uploads/` やローカルDBを新サイトへコピーする処理はありません。

- [編集者向けガイド](docs/editing.md)
- [セットアップ・公開手順](docs/setup.md)
- [移行状況](docs/migration-status.md)
- [構成と判断の記録](docs/architecture.md)

## 公開

`npm run build` 後に `npx cf deploy dist` でWorkersへ配信します。`cloudflare.config.ts` は静的配信のみの設定で、Workers上で実行するアプリケーションコードはありません。末尾スラッシュなしのURL、404ページ、RSS (`/feed.xml`)、サイトマップに対応します。旧 `/feed` は `/feed.xml` へリダイレクトします。

GitHub Actionsはテストだけを実行します。自動公開はCloudflare Workers BuildsのGit連携で設定します。初回公開・ドメイン切替は [セットアップ手順](docs/setup.md) に従って行ってください。

## ライセンス

MIT。以前のRails実装はGit履歴（移行前main: `a5e256e`）から参照できます。
