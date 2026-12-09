# Astro / Pages CMS移行状況

- 方針: 既存記事は移行しない。記事URL `/article/数字` を維持する。
- 公開: Cloudflare Workers Static Assets。Cloudflare Pagesは使用しない。
- 記事編集: Pages CMS。記事番号・下書き・概要・画像・本文を編集する。
- Googleログインの未完了作業はstash `paused Google login before Pages CMS migration` に退避済み。
- 旧Railsソースは移行ブランチから削除。Git履歴に残す。追跡対象の開発DBも削除対象。Git管理外のデータを公開用にコピーせず、既存VPS・本番DB・GCS・DNSは変更していない。
- 実装: Astro、CMS設定、番号付きURL、下書き除外、年月アーカイブ、RSS、サイトマップ、404、サニタイズ、Workers設定。
- 検証: Astroの型検査はエラー・警告0件。ユニットテスト6件、テスト記事での静的ビルド検証、本番記事0件のビルド、PC・スマートフォンのブラウザー検証に成功。cf deployのdry-runも成功（アップロードなし）。
- 外部設定: cf CLI認証とWorkersへの初回配信が完了。Git連携・Pages CMS接続・独自ドメイン切替は未完了。

## 確認した内容

- `npm test`: 下書きの除外、番号重複・不正番号・ファイル名不一致の拒否、日本時間の日付。
- `npm run test:site`: 数字URL、canonical、年月アーカイブ、RSS、サイトマップ、下書き混入防止、危険なHTMLの除去。
- `npm run test:browser`: ChromiumでPC（1440px）・スマートフォン（390px）の画像読み込み、ナビゲーション、横はみ出しなし、下書きURLの404。
- `npx cf deploy dist --dry-run`: 静的アセット専用の成果物を生成。

ブラウザー検証はローカルHTTPサーバー上のビルド済みHTMLが対象。Workers実環境のリダイレクト・ヘッダー・DNS・証明書は公開時に別途確認する。

確認画像: [記事0件のトップ（PC）](screenshots/home-desktop.png) / [テスト記事（スマートフォン）](screenshots/article-mobile.png)。画像内の記事はテスト用で、本番には含まれない。

## 次の作業

1. Cloudflare認証とWorkerへの初回配信。返されたworkers.dev URLで応答・404・ヘッダー・`/feed` の転送を確認する。
2. 移行PRとCI結果を確認し、mainへ反映する。
3. Workers BuildsのGit連携とPages CMSのリポジトリ接続を設定する。
4. Pages CMSで下書き保存・画像アップロード・公開操作を確認し、自動ビルドと公開結果を照合する。
5. 現在のDNS設定を控え、確認後に `mxchida.com` を切り替える。既存VPSは停止・削除しない。

具体的な操作は [セットアップと公開](setup.md)、記事の操作は [編集ガイド](editing.md) を参照。認証済み・PR作成済み・公開済みは、それぞれ実際の結果を確認してから更新する。

最終更新: 2026-12-08。作業ブランチ: `feature/astro-pages-cms`。

## 初回仮公開（2026-12-08）

- URL: https://machida-blog.machida-0ab.workers.dev
- Worker: `machida-blog`、アカウント: `@machida`。
- 配信バージョン: `33504581-e808-43cb-8008-2b2187de7bb2`。
- `cf auth whoami` で認証を確認し、ビルド・dry-run後に `cf deploy dist` が成功。
- 実URLでトップ200、`/feed` → `/feed.xml` の301、`/article/124` の404、CSP等のヘッダーを確認。
- 接続先アカウントの `cf zones list --name mxchida.com` は0件。ドメインの管理先・利用するCloudflareアカウントを確認してから独自ドメイン設定へ進む。
- DNS・既存VPSは変更していない。Git連携とPages CMSの接続はこれから。

## ネームサーバー変更（2026-12-08）

- ユーザー確認: `@mxchida.com` のメールは未利用。
- Value Domain One Panelで `mxchida.com` のネームサーバーをカスタマイズに変更し、`anna.ns.cloudflare.com` と `sage.ns.cloudflare.com` の2件だけを保存。画面の「ネームサーバーの設定を更新しました」と設定値を確認。
- 変更前の登録値: `ns11.value-domain.com` / `ns12.value-domain.com` / `ns13.value-domain.com`。DNSSECは管理画面で未利用。
- 保存直後の `.com` 権威サーバーへの照会は変更前の3件を返した。管理画面の保存は完了、DNSの委任反映は未確認。
- Cloudflareには既存VPSを指すルートとwwwのAレコードが取り込まれている（ユーザー提示画面で確認）。Workersの独自ドメイン接続は別途必要。

## 独自ドメイン切替準備（2026-12-08）

- `.com` 権威サーバーでCloudflareの2つのNSへの委任を確認。Cloudflareゾーンはactive。
- 切替前DNS: `mxchida.com` と `www.mxchida.com` はともにA `153.121.42.228`、proxied=true、TTL=auto。
- 切替先はWorker `machida-blog`。wwwの301転送は未完了。Workers Static Assetsの_redirectsで絶対URLの転送元は拒否されたため、別の転送ルールが必要。
- 戻す場合はWorkersのCustom Domainsを外して上記Aレコードを復元する。VPSは停止しない。

## 独自ドメイン公開確認（2026-12-09）

- 12月8日にルートの旧Aレコードを削除し、`cloudflare.config.ts` の `domains: ['mxchida.com']` をデプロイ。バージョン `5c53b78a-827b-4c39-b626-ff2900811305`。
- 12月9日に `https://mxchida.com/` の200と本番ビルドHTMLのSHA-256完全一致を確認。TLS検証を無効化していない。
- `/feed` は `/feed.xml` へ301転送。CSP等のヘッダーも確認。
- 未完了: www転送、移行PRの公開・main反映、Workers BuildsのGit連携、Pages CMS接続。
