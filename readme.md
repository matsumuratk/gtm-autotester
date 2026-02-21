# GTM Testing & Management Project

Google Tag Manager（GTM）の設定管理とプレビューモードでの自動テストを行うプロジェクトです。

## 主な機能

1. **GTMプレビューモード自動テスト**
   - dataLayer、GTMイベント、GA4イベント送信内容の自動確認
   - テストケースに基づいた自動操作と検証
   - テスト結果のレポート自動生成

2. **case.md自動生成ツール**
   - 現在のサイト状態を「正」としてテストケースを自動生成
   - 操作手順のみを記載すれば、実測値を自動取得

3. **GTM MCP Server**
   - GTMをMCPツールとして操作
   - トリガー/タグの作成と公開が可能

---

# 1. GTMプレビューモード自動テスト

## クイックスタート

### テストケースの実行

1. テストフォルダに移動（または新規作成）
   ```bash
   cd tests/sample-test
   ```

2. Claude Codeに指示
   ```
   case.mdに従ってGTMプレビューテストを実行してください
   ```

3. 結果確認
   - `case_output.md` が生成されます
   - PASS/FAIL/SKIPの結果、実測値、差分が記載されます

### テストケースの自動生成（make_case.md）

操作手順のみを記載した `make_case.md` から、完全な `case.md` を自動生成できます。

1. テンプレートをコピー
   ```bash
   cp tests/make_case.example.md tests/my-test/make_case.md
   ```

2. make_case.mdを編集
   - サイトとGTMの基本情報を記載
   - 操作手順のみを記載（想定値は不要）

3. Claude Codeに指示
   ```
   make_case.mdの内容でcase.mdを作成して
   ```

4. 自動生成
   - 実際にサイトを操作し、dataLayer、GTMイベント、GA4イベントを取得
   - 取得した実測値を「想定値」として設定した case.md を生成

詳細は [CLAUDE.md](CLAUDE.md) を参照してください。

---

# 2. GTM MCP Server

Google Tag Manager を MCP ツールとして操作するラッパーです。トリガー/タグの作成と公開が可能になります。

## セットアップ
1. Google Cloud で「Tag Manager API」を有効化し、サービスアカウントを作成。
2. 作成したサービスアカウントのメールを対象コンテナのユーザーとして追加し、編集（必要なら公開）権限を付与。
3. 認証設定  
   - ファイル指定: `GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json`  
   - またはインライン: `GTM_SERVICE_ACCOUNT_KEY='{\"type\":\"service_account\",...}'`
4. 公開も行う場合は `GTM_ALLOW_PUBLISH=1` をセット（これにより publish スコープを要求）。
5. Codex に登録  
   ```bash
   codex mcp add gtm -- node mcp/gtm-mcp.js
   ```

## 利用できるツール
- `gtm.listWorkspaces` — `accountId`, `containerId`
- `gtm.createTrigger` — `accountId`, `containerId`, `workspaceId`, `name`, `type`, `filter?`
- `gtm.createTag` — `accountId`, `containerId`, `workspaceId`, `name`, `type`, `tagArgs?`, `firingTriggerIds?`
- `gtm.publishWorkspace` — `accountId`, `containerId`, `workspaceId`, `notes?`（`GTM_ALLOW_PUBLISH=1` が必須）

## スコープ
- 編集: `https://www.googleapis.com/auth/tagmanager.edit.containers` と `...edit.containerversions`
- 公開: 上記に加えて `https://www.googleapis.com/auth/tagmanager.publish`（`GTM_ALLOW_PUBLISH=1` をセットした時のみ）

## 実行
```bash
npm run mcp:gtm
```

Codex からは `gtm.*` ツールを呼び出してトリガー作成や公開を指示できます。

### 設計と同期ワークフロー
- `npm run gtm:pull` : 現在の GTM ワークスペースを `docs/gtm-state.json` にエクスポートします（読み取りスコープ）。設計書更新の前に実行してください。
- `docs/gtm-design.md` : 人間向けの要約ドキュメント（編集自由）。
- `docs/gtm-state.json` : 機械可読なソース・オブ・トゥルース。編集後に同期できます。
- `npm run gtm:push` : `gtm-state.json` の内容を既存ワークスペースへ反映（アップサート）。`GTM_ACCOUNT_ID`, `GTM_CONTAINER_ID`, `GTM_WORKSPACE_ID`（任意）と編集スコープが必要です。
  - 既存アイテムは `name` または `id` で更新、新規は作成、削除は行いません。
  - `firingTriggerNames` を指定すると、トリガー名から自動で ID を解決します。
  - 公開は含みません。公開する場合は `gtm.publishWorkspace` ツールまたは UI で実施してください。

---

# ドキュメント構造

## プロジェクト全体
- **[CLAUDE.md](CLAUDE.md)** - Claude Code向けの詳細な指示書
  - テスト実行の流れ
  - case.mdとmake_case.mdの仕様
  - GA4イベント確認の詳細
  - トラブルシューティング

## テスト関連
- **[docs/gtm-preview-test-spec.md](docs/gtm-preview-test-spec.md)** - テストツールの技術仕様
  - case.mdフォーマット仕様
  - 実行フロー詳細
  - dataLayer/GA4検証ロジック
  - case_output.md出力形式

- **[tests/make_case.example.md](tests/make_case.example.md)** - make_case.mdのテンプレート
  - 使用方法の詳細
  - 記述例
  - 自動生成の説明

- **[tests/sample-test/case.md](tests/sample-test/case.md)** - サンプルテストケース
  - 実際のテストケース例
  - dataLayerとGA4想定値の記述例

## GTM設計関連
- **[docs/gtm-design.md](docs/gtm-design.md)** - GTM設計書（参照用）
  - サイト固有のGTMイベント定義
  - ecommerceスキーマ
  - タグ/トリガー一覧

---

# 更新履歴

- 2026-02-21: GTMプレビューモード自動テストツール実装完了
- 2026-02-21: GA4イベント送信内容の確認機能を追加
- 2026-02-21: make_case.mdによるcase.md自動生成機能の仕様を追加
