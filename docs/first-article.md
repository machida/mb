# 最初の記事の下書き

2026-12-15: `content/first-post` ブランチで `content/articles/1.md` を作成。

- タイトル: ブログを始めました。
- 内容: 開始の挨拶、Astro・Pages CMS・Cloudflare Workers Static Assetsの構成、Railsから変更した理由、記事URL。
- 作成時は `draft: true` でローカルに保存。
- 自動公開の完走はこの記事作成では検証していないため、稼働実績として本文に記載しない。
- ローカル検証: `npm run build` 成功。`dist/` に記事タイトル・記事URLが含まれないことを確認。

## Pages CMSへの反映（2026-12-17）

ローカルブランチだけに保存した記事は、Pages CMSで開いている `main` には表示されない。記事を管理画面で編集できるように、PR経由で `main` に取り込む。`draft: true` は維持するため、Webサイトには公開されない。

検証: ローカルのcheck・lint・test・test:site・build成功。PR #251のGitHub Actionsではブラウザーテストまで成功したが、既存依存の `css-what` に関する `npm audit`（moderate 4件、依存元を含む）が失敗した。記事と記録のみの変更で依存関係は変えていないため、下書きの取り込みと切り離し、依存の更新対応は未完了として残す。CI全体の成功とは扱わない。
