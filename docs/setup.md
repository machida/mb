# セットアップと公開

## ローカル

`.node-version` のNode.jsで `npm ci` → `npm run dev`。本番ビルドは `npm run build`、確認は `npm run preview`。初期記事は0件です。

## Cloudflare Workers

1. `npx cf auth login` で利用するCloudflareアカウントにログイン。
2. `npm run build` と `npx cf deploy dist --dry-run` を実行。
3. `npx cf deploy dist` で `machida-blog` Workerへ配信し、返されたworkers.devのURLで確認。
4. CloudflareのWorkers & Pages → Worker → BuildsでGitHubリポジトリを接続。公開ブランチはmain、ビルドは `npm run build`、デプロイは `npx cf deploy dist`。Node.jsは `.node-version` と同じ26.13.0を指定。
5. 公開ドメインを切り替える前に、プレビューで空の記事一覧・プロフィール・404・RSSを確認。
6. 確認後、WorkerのCustom Domainsに `mxchida.com` を設定し、DNS・証明書の有効化とHTTPS応答を確認。旧VPSのDNSがある場合は競合の扱いを確認してから切り替える。

GitHub ActionsはCIのみ。Workers Buildsを設定しない間は、CMSで保存しても自動公開されません。認証トークンはCloudflareの管理機能や環境変数で扱い、Gitへ保存しません。

`cloudflare.config.ts` は静的アセット専用。配信フォルダーはコマンドの `dist` 引数で指定します。Wrangler設定・Workersのサーバーコードは不要です。

## Pages CMS

https://app.pagescms.org/ でGitHub接続し、このリポジトリを選択します。初回はGitHub Appのインストールまたは対象リポジトリへの権限追加が必要です。移行PRをレビュー中はそのブランチ、公開後はmainを選びます。

Google OAuthクライアントは不要です。Pages CMSのGitHub認証と編集権限を使用します。

## 切替・ロールバック

旧Railsサイトは移行前main `a5e256e` に残っています。この移行だけでVPS・DB・GCS・DNSは削除しません。新サイトの配信確認前に既存VPSを停止しないでください。切替後に問題が出た場合は、Workersの直前の正常デプロイへ戻すか、DNSを記録した旧設定へ戻します。

## 参考

- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/cf/projects/cloudflare-config/
- https://pagescms.org/docs/

## 現在の接続状態（2026-12-09）

`mxchida.com` はWorkersに接続済み。設定は `cloudflare.config.ts` の `worker.domains` に保持する。www転送とGit連携・Pages CMS接続は未完了。詳細は [移行状況](migration-status.md) を参照。
