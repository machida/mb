# 2026-12-07 依存更新の統合

## 対象

- Dependabot PR #219、#220、#223、#225、#231、#233、#234、#235、#236、#237を専用ブランチで統合。
- solid_queue 1.7.2、kaminari 1.3.3、view_component 4.25.0、google-cloud-storage 1.62.2、thruster 0.1.28。
- Playwright Rubyクライアント1.65.0とnpm 1.65.2、ESLint 10.16.0、globals 17.15.0、Prettier 3.10.2。
- 既存mainでも失敗していたセキュリティ検査への対応として、rack 3.2.9、net-ssh 7.3.10、websocket-driver 0.9.2、websocket-extensions 0.3.0、cross-spawn 7.1.2へ更新。
- npmのminimatch overrideを維持し、package-lock.jsonとyarn.lockを同期。

## 検証状況

- `bundle exec bundler-audit check --update`: 脆弱性0件。
- `bundle exec brakeman --no-pager`: エラー0件、警告0件。
- `npm audit fix`: 更新後の脆弱性0件。
- `npm run lint`: cross-spawn更新後も通過。ERB 513ファイルでエラー0件。parserのRuby対応警告あり。
- `COVERAGE=true bundle exec rails test:all`: 405 runs / 1534 assertions / 0 failures / 0 errors / 0 skips。行カバレッジ92.14%、分岐85.71%。初回はChromium未インストールで中断し、`npx playwright install chromium`後に再実行した結果。

## 引き継ぎ

統合ブランチは `feature/merge-pr-security-updates`。元PRの最新HEADをマージコミットで含めるため、統合PRもmerge方式で取り込む。ローカルの `Materials/` は対象外。
マイグレーション・環境変数の変更はない。mainへのマージ後はCI成功時に既存ワークフローがKamalデプロイを実行する。
