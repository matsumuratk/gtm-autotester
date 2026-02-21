# GTM Test Skill

Google Tag Manager（GTM）プレビューモードでのテスト自動化Skillです。

## 概要

このSkillは、`case.md`に記載されたテストケースに従って、以下を自動的に実行します：

1. GTMプレビューモードでサイトを起動
2. 各テストケースの操作手順を実行
3. dataLayer、GTMイベント、GA4イベントを検証
4. GTMイベントログを取得
5. GTMセッションをエクスポート
6. テスト結果を4つのファイルとして出力

## 使用方法

### 基本的な使い方

```bash
/gtm-test tests/sample-ec-1
```

### オプション付き

```bash
# カスタム出力フォルダ名を指定
/gtm-test tests/sample-ec-1 --output my-custom-output

# テスト後にブラウザを閉じない（デバッグ用）
/gtm-test tests/sample-ec-1 --no-cleanup

# ヘッドレスモードで実行
/gtm-test tests/sample-ec-1 --headless
```

## 引数

| 引数 | 必須 | 説明 | デフォルト値 |
|------|------|------|--------------|
| `test_folder` | ✅ | テストケースフォルダのパス（case.mdを含む） | - |
| `--output` | ❌ | 出力フォルダ名 | `output_yyyymmddHHMMSS` |
| `--no-cleanup` | ❌ | テスト後にブラウザを閉じない | false |
| `--headless` | ❌ | ヘッドレスモードで実行 | false |

## 前提条件

1. **Chrome DevTools MCP**: 利用可能であること
2. **case.md**: `{test_folder}/case.md` が存在すること
3. **GTMアクセス権**: 指定されたGTMアカウント・コンテナへのアクセス権があること

## 出力ファイル

テスト実行後、以下の4つのファイルが `{test_folder}/output_yyyymmddHHMMSS/` に生成されます：

### 1. case_output.md
テスト結果レポート

**含まれる情報:**
- 実行日時、サイト名、GTMコンテナ情報
- 結果サマリー（PASS/FAIL/SKIP件数）
- 各テストケースの詳細結果
  - 実行ログ
  - dataLayer実測値
  - GA4イベント実測値
  - 想定値との比較表（dataLayerとGA4）
  - 差分（FAILの場合）

### 2. case_log.md
GTMイベントログ

**含まれる情報:**
- 各テストケースで発生したGTMイベントの詳細
  - 番号（発生順序）
  - イベント名
  - API呼び出し
  - 配信されたタグ（タグ名とID）
  - 変数（変数名と値）

### 3. gtm_session_export.json
GTMセッションエクスポート（JSON形式）

**含まれる情報:**
- GTMプレビュー画面から「セッションをエクスポート」機能で取得した生のJSONデータ
- セッション全体の詳細情報（イベント発火履歴、タグの実行状態、変数の値、トリガーの評価結果）

### 4. gtm_session_export.md
GTMセッションエクスポート（Markdown形式）

**含まれる情報:**
- `gtm_session_export.json` を読みやすいMarkdown形式に変換したファイル
- セッション概要、イベント一覧、発火したタグ、変数の値、トリガー評価結果

## テストケースファイル（case.md）

テストケースは `case.md` ファイルに定義します。

### 基本構造

```markdown
---
site_name: your-site-name
gtm_account_id: 6316666414
gtm_container_id_numeric: 232001216
gtm_container_id: GTM-XXXXXXX
workspace_name: Default Workspace
start_url: https://example.com/
---

## テストケース 1: ページビュー

### 操作手順
1. トップページを開く
2. 待機（3秒）

### 確認事項
- **dataLayer想定値**:
  ```json
  {
    "event": "gtm.js"
  }
  ```
```

詳細は `templates/case.example.md` を参照してください。

## 想定値の記述ルール

### 具体的な値
```json
{
  "event": "page_view",
  "currency": "JPY"
}
```
具体的な値を指定した場合、厳密一致で比較されます。

### "任意" の使用
```json
{
  "transaction_id": "任意",
  "item_id": "任意"
}
```
`"任意"` を指定すると、値の一致ではなく、フィールドの**存在のみ**を確認します。

### null の使用
```json
{
  "optional_field": null
}
```
`null` を指定すると、フィールドが存在しないことを許容します。

## トラブルシューティング

### 要素が見つからない
- スナップショットでページ構造を確認
- 正しいuid（要素識別子）を特定

### dataLayerが空
- 待機時間を増やす（3秒→5秒）
- サイトのコンソールでdataLayerを手動確認

### GTMイベントが発火しない
- GTMプレビュー画面で「Not Fired」のタグを確認
- トリガー条件（イベント値等）を確認
- GTM設計書と照らし合わせ

## 関連ドキュメント

- [gtm-skill-design.md](https://github.com/your-repo/docs/gtm-skill-design.md) - Skill設計書
- [gtm-preview-test-spec.md](https://github.com/your-repo/docs/gtm-preview-test-spec.md) - テスト仕様書

## バージョン履歴

- **v1.1.0** (2026-02-21)
  - GTMイベントログ機能（case_log.md）を追加
  - GTMセッションエクスポート機能（gtm_session_export.json、gtm_session_export.md）を追加
  - 出力ファイルを4つに拡張

- **v1.0.0** (2026-02-21)
  - 初版リリース
  - dataLayer、GTMイベント、GA4イベント検証機能
