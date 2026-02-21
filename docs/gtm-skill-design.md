# GTMテストツール Skill設計書

## 概要

GoogleTagManager（GTM）プレビューモードでのテスト自動化を、Claude Codeの**Skill**として実装することで、任意のプロジェクトで再利用可能にします。

## Skill構成

### ディレクトリ構造

```
~/.claude/skills/gtm-test/
├── skill.json                 # Skill定義ファイル
├── prompt.md                  # テスト実行プロンプト
├── README.md                  # ドキュメント
└── templates/
    ├── case.example.md        # case.mdテンプレート
    └── make_case.example.md   # make_case.mdテンプレート

~/.claude/skills/gtm-make-case/
├── skill.json                 # Skill定義ファイル
├── prompt.md                  # case.md生成プロンプト
├── README.md                  # ドキュメント
└── templates/
    └── make_case.example.md   # make_case.mdテンプレート
```

---

## Skill 1: `/gtm-test` - テスト実行

### 目的
GTMプレビューモードでcase.mdに記載されたテストケースを実行し、結果をcase_output.mdに出力します。

### 使用方法

```bash
# 基本的な使い方
/gtm-test tests/sample-ec-1

# オプション付き
/gtm-test tests/sample-ec-1 --output custom-output-folder
```

### 引数仕様

| 引数 | 必須 | 説明 | デフォルト値 |
|------|------|------|--------------|
| `test_folder` | ✅ | テストケースフォルダのパス（case.mdを含む） | - |
| `--output` | ❌ | 出力フォルダ名 | `output_yyyymmddHHMMSS` |
| `--no-cleanup` | ❌ | テスト後にブラウザを閉じない | false |
| `--headless` | ❌ | ヘッドレスモードで実行 | false |

### 実行前提条件

1. **必須ファイル**: `{test_folder}/case.md` が存在すること
2. **Chrome DevTools MCP**: 利用可能であること
3. **GTMアクセス権**: 指定されたGTMアカウント・コンテナへのアクセス権があること

### 実行フロー

```mermaid
graph TD
    A[/gtm-test呼び出し] --> B[case.mdを読み込み]
    B --> C[メタ情報を抽出]
    C --> D[GTM管理画面を開く]
    D --> E[ログイン待機<br/>ユーザーに手動ログインを促す]
    E --> F[ワークスペースを選択]
    F --> G[プレビューモードを起動]
    G --> H[サイトを起動]
    H --> I{テストケースをループ}
    I --> J[操作手順を実行]
    J --> K{手動操作指示?}
    K -->|あり| L[ユーザー入力待ち]
    K -->|なし| M[dataLayerを取得]
    L --> M
    M --> N[GTMイベントを確認]
    N --> O[GA4イベントを取得]
    O --> P[GTMイベントログを取得]
    P --> Q[想定値と比較]
    Q --> R[結果を記録]
    R --> I
    I -->|全て完了| S[GTMセッションをエクスポート]
    S --> T[結果ファイル群を生成]
    T --> U[ブラウザを終了]
    U --> V[完了]
```

### 出力ファイル

テスト実行後、以下の4つのファイルが生成されます：

#### 1. case_output.md - テスト結果レポート（自動生成）

```
{test_folder}/output_yyyymmddHHMMSS/case_output.md
```

**内容:**
- 実行日時、サイト名、GTMコンテナ情報
- 結果サマリー（PASS/FAIL/SKIP件数）
- 各テストケースの詳細結果
  - 実行ログ
  - dataLayer実測値
  - GA4イベント実測値
  - 想定値との比較表（dataLayerとGA4）
  - 差分（FAILの場合）

#### 2. case_log.md - GTMイベントログ（自動生成）

```
{test_folder}/output_yyyymmddHHMMSS/case_log.md
```

**内容:**
- 各テストケースで発生したGTMイベントの詳細
  - **番号**: イベントの発生順序
  - **イベント名**: GTMで発火したイベント（例: `gtm.js`, `page_view`, `add_to_cart`）
  - **API呼び出し**: GTMコンテナへのAPIリクエスト情報
  - **配信されたタグ**: 発火したタグ名とタグID（例: `GA4 PVイベント (ID: 19)`）
  - **変数**: イベントで使用された変数名と値のリスト

**フォーマット例:**
```markdown
## テストケース 1: ページビュー

| 番号 | イベント名 | API呼び出し | 配信されたタグ | 変数 |
|-----|----------|-----------|-------------|-----|
| 1 | gtm.js | Container Loaded | - | gtm.start: 1708512345678 |
| 2 | page_view | GA4 Event | GA4 PVイベント (ID: 19) | page_path: /, page_title: ホーム |
```

#### 3. gtm_session_export.json - GTMセッションエクスポート（JSON形式、自動生成）

```
{test_folder}/output_yyyymmddHHMMSS/gtm_session_export.json
```

**内容:**
- GTMプレビュー画面から「セッションをエクスポート」機能で取得した生のJSONデータ
- セッション全体の詳細情報（GTMが提供する完全なデータ）
  - イベント発火履歴
  - タグの実行状態
  - 変数の値
  - トリガーの評価結果

#### 4. gtm_session_export.md - GTMセッションエクスポート（Markdown形式、自動生成）

```
{test_folder}/output_yyyymmddHHMMSS/gtm_session_export.md
```

**内容:**
- `gtm_session_export.json` を読みやすいMarkdown形式に変換したファイル
  - **セッション概要**: セッションID、コンテナ情報、エクスポート日時
  - **イベント一覧**: テーブル形式（イベント番号、名前、発生時刻）
  - **発火したタグ**: テーブル形式（タグ名、ID、発火イベント、結果）
  - **変数の値**: カテゴリ別に整理（Built-in、ユーザー定義、DataLayer）
  - **トリガー評価結果**: テーブル形式（トリガー名、評価結果）

**フォーマット例:**
```markdown
# GTMセッションエクスポート

## セッション概要
- セッションID: preview-abc123
- コンテナ: GTM-WBT2XQDS
- エクスポート日時: 2026-02-21 14:45:00

## イベント一覧
| # | イベント名 | 発生時刻 |
|---|-----------|---------|
| 1 | gtm.js | 14:30:00 |
| 2 | page_view | 14:30:01 |

## 発火したタグ
| タグ名 | タグID | 発火イベント | 結果 |
|-------|-------|------------|-----|
| GA4 PVイベント | 19 | page_view | Success |
```

### エラーハンドリング

| エラーケース | 動作 |
|--------------|------|
| case.mdが存在しない | エラーメッセージを表示して終了 |
| GTMログイン失敗 | ユーザーに再ログインを促す |
| 要素が見つからない | スナップショットを取得して確認を促す |
| タイムアウト | 待機時間を延長するか確認 |
| ネットワークエラー | リトライ（最大3回） |

---

## Skill 2: `/gtm-make-case` - case.md自動生成

### 目的
make_case.mdに記載された操作手順に従ってサイトを実際に操作し、dataLayerとGA4イベントの実測値を取得して、完全なcase.mdを自動生成します。

### 使用方法

```bash
# 基本的な使い方
/gtm-make-case tests/sample-ec-2

# オプション付き
/gtm-make-case tests/sample-ec-2 --output case_generated.md
```

### 引数仕様

| 引数 | 必須 | 説明 | デフォルト値 |
|------|------|------|--------------|
| `test_folder` | ✅ | テストケースフォルダのパス（make_case.mdを含む） | - |
| `--output` | ❌ | 生成するcase.mdのファイル名 | `case.md` |
| `--no-cleanup` | ❌ | 生成後にブラウザを閉じない | false |

### 実行前提条件

1. **必須ファイル**: `{test_folder}/make_case.md` が存在すること
2. **Chrome DevTools MCP**: 利用可能であること
3. **GTMアクセス権**: 指定されたGTMアカウント・コンテナへのアクセス権があること

### 実行フロー

```mermaid
graph TD
    A[/gtm-make-case呼び出し] --> B[make_case.mdを読み込み]
    B --> C[メタ情報を抽出]
    C --> D[GTM管理画面を開く]
    D --> E[ログイン待機]
    E --> F[ワークスペースを選択]
    F --> G[プレビューモードを起動]
    G --> H[サイトを起動]
    H --> I{テストケースをループ}
    I --> J[操作手順を実行]
    J --> K{手動操作指示?}
    K -->|あり| L[ユーザー入力待ち]
    K -->|なし| M[dataLayerを取得]
    L --> M
    M --> N[GTMイベントを確認]
    N --> O[GA4イベントを取得]
    O --> P[実測値を記録]
    P --> Q[想定値フォーマットに変換]
    Q --> I
    I -->|全て完了| R[case.mdを生成]
    R --> S[ブラウザを終了]
    S --> T[完了]
```

### 実測値の自動変換ルール

| 条件 | 変換ルール |
|------|------------|
| トランザクションID | `"任意"` に変換 |
| タイムスタンプ | `"任意"` に変換 |
| 動的に生成される値 | `"任意"` に変換 |
| オプショナルフィールド | `null` に設定 |
| 固定値 | そのまま記録 |

**自動判定基準:**
- 数値のみで構成され、桁数が10桁以上 → タイムスタンプと判定
- UUID形式（`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`） → 動的値と判定
- 実行ごとに変わる可能性がある値 → `"任意"` に変換

### 出力ファイル

#### case.md（自動生成）

```
{test_folder}/case.md
```

**内容:**
- YAMLフロントマター（make_case.mdから継承）
- 各テストケース
  - 操作手順（make_case.mdから継承）
  - 手動操作指示（make_case.mdから継承）
  - 確認事項（自動生成）
    - dataLayer想定値
    - GTMイベント発火情報
    - GA4イベント想定値

---

## 入力ファイル仕様

### case.md（テスト実行用）

詳細は [gtm-preview-test-spec.md](gtm-preview-test-spec.md) を参照。

**最小限の構成:**
```yaml
---
site_name: my-site
gtm_account_id: 6316666414
gtm_container_id_numeric: 232001216
gtm_container_id: GTM-XXXXXXX
workspace_name: Default Workspace
start_url: https://example.com/
---

## テストケース 1: ページビュー
### 操作手順
1. トップページを開く

### 確認事項
- **dataLayer想定値**:
  ```json
  {
    "event": "gtm.js"
  }
  ```
```

### make_case.md（case.md生成用）

**最小限の構成:**
```yaml
---
site_name: my-site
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
```

**差分:**
- 「確認事項」セクションが不要（自動生成される）
- 操作手順のみを記述

---

## プロジェクト構成要件

### 推奨ディレクトリ構造

```
{プロジェクトルート}/
├── tests/                          # テストケースフォルダ
│   ├── sample-ec-1/                # テストケース1
│   │   ├── case.md                 # テスト定義
│   │   └── output_20260221120000/  # 実行結果（自動生成）
│   │       ├── case_output.md      # テスト結果レポート
│   │       ├── case_log.md         # GTMイベントログ
│   │       ├── gtm_session_export.json     # GTMセッションエクスポート（JSON）
│   │       └── gtm_session_export.md       # GTMセッションエクスポート（Markdown）
│   ├── sample-ec-2/                # テストケース2
│   │   ├── make_case.md            # 操作手順のみ
│   │   └── case.md                 # 自動生成されたテスト定義
│   └── make_case.example.md        # テンプレート
├── docs/
│   └── gtm-design.md               # GTM設計書（参照用）
└── README.md
```

### 必須ファイル
- `tests/{test_name}/case.md` または `tests/{test_name}/make_case.md`

### オプションファイル
- `docs/gtm-design.md`: GTMイベント設計書（参照用）

---

## 依存関係

### 必須
1. **Claude Code CLI**: v1.0.0以降
2. **Chrome DevTools MCP**: 有効化されていること
3. **Chrome/Chromium**: インストール済み

### オプション
- **GTM設計書**: サイト固有のイベント定義（参照用）

---

## Skill定義ファイル

### gtm-test/skill.json

```json
{
  "name": "gtm-test",
  "version": "1.0.0",
  "description": "GTMプレビューモードでテストケース（case.md）を実行し、dataLayer・GTMイベント・GA4イベントを検証",
  "usage": "/gtm-test <test_folder> [--output <folder>] [--no-cleanup] [--headless]",
  "examples": [
    "/gtm-test tests/sample-ec-1",
    "/gtm-test tests/sample-ec-1 --output custom-output"
  ],
  "args": [
    {
      "name": "test_folder",
      "required": true,
      "description": "テストケースフォルダのパス（case.mdを含む）"
    },
    {
      "name": "--output",
      "required": false,
      "description": "出力フォルダ名（デフォルト: output_yyyymmddHHMMSS）"
    },
    {
      "name": "--no-cleanup",
      "required": false,
      "description": "テスト後にブラウザを閉じない"
    },
    {
      "name": "--headless",
      "required": false,
      "description": "ヘッドレスモードで実行"
    }
  ],
  "requires": [
    "chrome-devtools-mcp"
  ]
}
```

### gtm-make-case/skill.json

```json
{
  "name": "gtm-make-case",
  "version": "1.0.0",
  "description": "make_case.mdから完全なcase.mdを自動生成（dataLayer・GTMイベント・GA4イベントの実測値を取得）",
  "usage": "/gtm-make-case <test_folder> [--output <filename>] [--no-cleanup]",
  "examples": [
    "/gtm-make-case tests/sample-ec-2",
    "/gtm-make-case tests/sample-ec-2 --output case_generated.md"
  ],
  "args": [
    {
      "name": "test_folder",
      "required": true,
      "description": "テストケースフォルダのパス（make_case.mdを含む）"
    },
    {
      "name": "--output",
      "required": false,
      "description": "生成するcase.mdのファイル名（デフォルト: case.md）"
    },
    {
      "name": "--no-cleanup",
      "required": false,
      "description": "生成後にブラウザを閉じない"
    }
  ],
  "requires": [
    "chrome-devtools-mcp"
  ]
}
```

---

## Skill実装詳細（prompt.md ガイド）

### /gtm-test の実行処理

#### フェーズ3: 各テストケースの実行

テストケースごとに以下を順次実行します：

**ステップ1-5**: 既存処理（操作手順実行、dataLayer取得、GTMイベント確認、GA4イベント取得、想定値比較）

**ステップ6: GTMイベントログの取得**

```
# GTMプレビューページを選択
mcp__chrome-devtools__select_page(pageId=gtm_preview_page_id)

# スナップショットでイベントリストを取得
snapshot = mcp__chrome-devtools__take_snapshot()

# スナップショットからイベント情報を抽出
# - イベント名（Summary画面に表示されているイベント）
# - 発火したタグ（Tags画面に表示されているタグ名とID）
# - 使用された変数（Variables画面に表示されている変数名と値）
```

**取得する情報:**
1. **番号**: イベントの発生順序（1, 2, 3, ...）
2. **イベント名**: GTMで発火したイベント（例: `gtm.js`, `page_view`, `add_to_cart`）
3. **API呼び出し**: GTMコンテナへのAPIリクエスト情報（例: `Container Loaded`, `GA4 Event`）
4. **配信されたタグ**: 発火したタグのリスト（タグ名とタグID）
5. **変数**: イベントで使用された変数名と値

この情報は内部バッファに蓄積し、後でcase_log.mdとして出力します。

#### フェーズ4: 全テストケース完了後の処理

**ステップ7: GTMセッションのエクスポート**

```
# GTMプレビューページを選択
mcp__chrome-devtools__select_page(pageId=gtm_preview_page_id)

# 「セッションをエクスポート」ボタンをクリック
# GTMプレビュー画面右上のメニューから「Export」または「セッションをエクスポート」を選択
mcp__chrome-devtools__take_snapshot()  # ボタン位置を確認
mcp__chrome-devtools__click(uid="export-session-button-uid")

# エクスポートされたJSONファイルをダウンロード
# ブラウザのダウンロードフォルダから取得
# または、クリップボード経由でJSONデータを取得
```

**エクスポートしたデータの保存:**

1. **JSON形式で保存**
   ```
   Write(
     file_path: f"{test_folder}/{output_dir}/gtm_session_export.json",
     content: エクスポートしたJSONデータ
   )
   ```

2. **Markdown形式に変換して保存**
   ```python
   # JSONデータをパース
   session_data = json.loads(exported_json)

   # Markdown形式に変換
   markdown_content = convert_gtm_session_to_markdown(session_data)

   # ファイルに保存
   Write(
     file_path: f"{test_folder}/{output_dir}/gtm_session_export.md",
     content: markdown_content
   )
   ```

**Markdown変換の内容:**
- セッション概要: セッションID、コンテナ情報、エクスポート日時
- イベント一覧: テーブル形式（イベント番号、名前、発生時刻）
- 発火したタグ: テーブル形式（タグ名、ID、発火イベント、結果）
- 変数の値: カテゴリ別に整理（Built-in、ユーザー定義、DataLayer）
- トリガー評価結果: テーブル形式（トリガー名、評価結果）

**ステップ8: 結果ファイル群の生成**

出力フォルダ内に以下の4つのファイルを生成：

1. **case_output.md** - テスト結果レポート
2. **case_log.md** - GTMイベントログ（ステップ6で収集した情報）
3. **gtm_session_export.json** - GTMセッションエクスポート（JSON形式）
4. **gtm_session_export.md** - GTMセッションエクスポート（Markdown形式）

```
# テスト結果レポート
Write(
  file_path: f"{test_folder}/{output_dir}/case_output.md",
  content: Markdown形式のレポート
)

# GTMイベントログ
Write(
  file_path: f"{test_folder}/{output_dir}/case_log.md",
  content: Markdown形式のGTMイベントログ
)

# GTMセッションエクスポート（JSON）
Write(
  file_path: f"{test_folder}/{output_dir}/gtm_session_export.json",
  content: エクスポートしたJSONデータ
)

# GTMセッションエクスポート（Markdown）
Write(
  file_path: f"{test_folder}/{output_dir}/gtm_session_export.md",
  content: JSON→Markdown変換したデータ
)
```

**出力先:**
- 各テストフォルダ内に `output_yyyymmddHHMMSS` フォルダを作成
- その中に4つのファイルを保存
- 実行ごとに新しいフォルダが作成されるため、履歴が残る

---

## 移行計画

### ステップ1: Skill実装
1. `~/.claude/skills/gtm-test/` を作成
2. `~/.claude/skills/gtm-make-case/` を作成
3. 各Skillのファイルを配置
4. テンプレートファイルをコピー

### ステップ2: 既存CLAUDE.mdの更新
1. Skillの使い方を簡潔に記載
2. 詳細な実行フローはSkill内に移動
3. プロジェクト固有の設定のみ残す

**更新後のCLAUDE.md例:**
```markdown
# GTMテストツール

## 使い方

### テスト実行
```bash
/gtm-test tests/sample-ec-1
```

### case.md自動生成
```bash
/gtm-make-case tests/sample-ec-2
```

詳細は `~/.claude/skills/gtm-test/README.md` を参照。
```

### ステップ3: 動作確認
1. 既存のテストケース（`tests/sample-ec-1/`）でテスト
2. 新規テストケースで`/gtm-make-case`を実行
3. 生成された`case.md`で`/gtm-test`を実行

### ステップ4: ドキュメント更新
1. README.mdにSkillの使い方を追加
2. `docs/gtm-preview-test-spec.md`にSkill情報を追加

---

## セキュリティ考慮事項

### 認証情報の取り扱い
- GTMログインは手動操作（自動化しない）
- 認証トークンは保存しない
- ブラウザセッションはテスト後に破棄

### アクセス制御
- `case.md`に記載されたドメイン以外へのアクセスは確認を要求
- GTM管理画面以外の操作は制限

### データ保護
- 個人情報を含むdataLayerは注意して取り扱う
- 出力ファイルに機密情報が含まれる場合は警告

---

## 今後の拡張案

### Phase 2: マルチサイト対応
- 複数サイトのテストを一括実行
- サイト横断のレポート生成

### Phase 3: CI/CD統合
- GitHub Actions対応
- テスト失敗時の自動アラート

### Phase 4: ビジュアルリグレッションテスト
- スクリーンショット比較
- GTMデバッグパネルのキャプチャ

---

## まとめ

この設計により、GTMテストツールは：
- ✅ **再利用可能**: どのプロジェクトでも`/gtm-test`で実行可能
- ✅ **保守性向上**: Skill内で完結し、CLAUDE.mdがシンプルに
- ✅ **拡張性**: 新機能の追加が容易
- ✅ **ドキュメント化**: Skill自体がドキュメント
- ✅ **包括的なログ**: GTMイベントログとセッションエクスポートで詳細なデバッグが可能

---

## 更新履歴

- **2026-02-21 v1.0**: 初版作成
  - `/gtm-test` と `/gtm-make-case` の基本設計
  - dataLayer、GTMイベント、GA4イベント検証機能
- **2026-02-21 v1.1**: 追加機能の反映
  - **GTMイベントログ機能** (case_log.md) の追加
    - 各テストケースで発生したGTMイベントの詳細を記録
    - イベント番号、イベント名、API呼び出し、配信されたタグ、変数を含む
  - **GTMセッションエクスポート機能** の追加
    - gtm_session_export.json（JSON形式）
    - gtm_session_export.md（Markdown形式）
    - セッション全体の詳細情報を保存
  - 出力ファイルを4つに拡張（case_output.md、case_log.md、gtm_session_export.json、gtm_session_export.md）

次のステップ: この設計に基づいてSkillを実装しますか？
