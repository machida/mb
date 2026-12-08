# 構成と判断の記録

決定日: 2026-12-08。

## 採用する構成

記事はPages CMSで編集し、GitHubへMarkdownと画像として保存する。Astroが静的HTMLを生成し、Cloudflare Workers Static Assetsで配信する。Git連携設定後はmainへの更新をWorkers Buildsがビルド・公開する。

Pages CMSとCloudflare Pagesは別のサービス。今回、Cloudflare Pagesは使用しない。Cloudflareを使いたいという希望に合わせ、Workersの静的配信機能を採用した。公式資料は [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) と [Pages CMS](https://pagescms.org/docs/) を参照。

## Railsから変更する範囲

記事中心のサイトとして、サーバー・DB・独自管理画面の運用を減らす。Rails、Kamal、独自の管理者認証、パスワード再設定、GCSアップロードは新サイトでは使わない。Pages CMSはGitHub認証を使うため、検討していたGoogleログイン追加は取りやめる。

記事はこれから作成するため、既存記事の移行は行わない。旧環境の停止や削除はこのコード移行に含めない。旧実装の参照先と戻し方は [公開手順](setup.md) に残す。

## 記事URLと公開制御

- `/article/123` の形式を維持する。タイトルを変えてもURLを変えない。
- 記事番号は新規作成時に手動指定する。自動採番は実装しない。番号とファイル名の不一致・重複をビルド時に拒否する。
- 下書きは静的成果物から除外する。Git上の下書きを秘密にするにはprivateリポジトリが必要。
- 日付は表示・並べ替え・アーカイブに使う。予約公開は実装せず、下書きをオフにする操作で公開する。

## 静的ファイルと安全性

公開用フォルダーは `static/`。旧Railsの `public/` にはローカルのアップロード画像が残り得るため、Astro標準の公開フォルダーを変更した。CMS画像は `static/media/` でGit管理する。記事Markdownはサニタイズし、公開ページはクライアント側JavaScriptなしで表示する。

Workers設定は `cloudflare.config.ts`、操作はcf CLIを使う。配信対象は `cf deploy dist` の引数で明示する。Workersのサーバー処理やDBは追加しない。

## 記録の更新先

判断が変わったらこのファイル、作業結果は [移行状況](migration-status.md)、操作の変更は [編集ガイド](editing.md) と [公開手順](setup.md) に反映する。未確認の項目は完了扱いにせず、確認日と結果を残す。秘密値や認証トークンは記録しない。
