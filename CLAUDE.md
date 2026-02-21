# GoogleTagManager テスト自動化プロジェクト

このプロジェクトは、GoogleTagManager（GTM）プレビューモードでの自動テストツールです。

## 概要

GTMの設定後、プレビューモードでサイトを立ち上げ、指定した動作で遷移し、テストケースに則り確認します。

**確認内容:**
- dataLayerの内容
- GTMイベントの発火状態
- GA4への実際の送信内容（ネットワークリクエストをキャプチャ）
- GTMイベントログ（発火したタグ、変数）
- GTMセッション全体の詳細情報

---

## 使い方（Skill）

このプロジェクトには専用のSkillが組み込まれています。

### テスト実行

```bash
/gtm-test tests/sample-ec-1
```

**出力ファイル:**
- `output_yyyymmddHHMMSS/case_output.md` - テスト結果レポート
- `output_yyyymmddHHMMSS/case_log.md` - GTMイベントログ
- `output_yyyymmddHHMMSS/gtm_session_export.json` - セッションエクスポート（JSON）
- `output_yyyymmddHHMMSS/gtm_session_export.md` - セッションエクスポート（Markdown）

### case.md自動生成

操作手順のみを記載した `make_case.md` から、完全な `case.md` を自動生成：

```bash
/gtm-make-case tests/my-test
```

**従来の方法も使用可能:**
- `case.mdに従ってGTMプレビューテストを実行してください`
- `make_case.mdの内容でcase.mdを作成して`

詳細は [.claude/skills/gtm-test/README.md](.claude/skills/gtm-test/README.md) を参照してください。

---

## 環境定義

### ディレクトリ構成

```
tests/
├── sample-ec-1/                # テストケース1
│   ├── case.md                 # テスト定義
│   └── output_yyyymmddHHMMSS/  # 実行結果（自動生成）
│       ├── case_output.md
│       ├── case_log.md
│       ├── gtm_session_export.json
│       └── gtm_session_export.md
├── sample-ec-2/                # テストケース2
│   ├── make_case.md            # 操作手順のみ
│   └── case.md                 # 自動生成
└── make_case.example.md        # テンプレート
```

### 実行ルール

- テストフォルダごとに `case.md` を配置
- 実行結果は `output_yyyymmddHHMMSS/` に保存（実行ごとに新規作成）
- 履歴が残るため、過去の結果と比較可能

---

## GTMアカウント情報の取得方法

GTM管理画面のURLから必要な情報を取得できます：

```
https://tagmanager.google.com/#/container/accounts/6316666414/containers/232001216/workspaces/15
                                                     ↑アカウントID      ↑コンテナID(数値)        ↑ワークスペースID
```

**必要な情報（case.mdのYAMLフロントマターに記載）:**
- `gtm_account_id`: アカウントID（数値、例: `6316666414`）
- `gtm_container_id_numeric`: コンテナID（数値形式、例: `232001216`）
- `gtm_container_id`: コンテナID（`GTM-`形式、例: `GTM-WBT2XQDS`）
- `workspace_name`: ワークスペース名（例: `Default Workspace`, `20260121`）
- `gtm_workspace_id`（オプション）: ワークスペースID（数値、例: `15`）
  - 指定した場合は直接ワークスペースを開く
  - 未指定の場合は `workspace_name` で検索

---

## 想定値の記述ルール

### 具体的な値

```json
{
  "event": "page_view",
  "page_path": "/",
  "currency": "JPY"
}
```

具体的な値を指定した場合、**厳密一致**で比較されます。

### "任意" の使用

```json
{
  "transaction_id": "任意",
  "item_id": "任意",
  "gtm.start": "任意"
}
```

`"任意"` を指定すると、値の一致ではなく、**フィールドの存在のみ**を確認します。
実装依存の値（商品ID、トランザクションID、タイムスタンプ等）に使用します。

### null の使用

```json
{
  "optional_field": null
}
```

`null` を指定すると、**フィールドが存在しないこと**を許容します。
オプショナルなフィールドの検証に使用します。

### GA4イベント想定値の記述

dataLayerと同様に、GA4イベント送信内容の想定値も記述できます：

```markdown
### 確認事項
- **dataLayer想定値**:
  ```json
  {
    "event": "page_view",
    "page_path": "/"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "page_view",
    "page_location": "https://example.com/",
    "page_title": "任意"
  }
  ```
```

**GA4パラメータ:**
- `event_name`: イベント名
- `page_location`, `page_title`, `currency`, `value`, `items` など

---

## 手動操作指示

テストケースに「手動操作指示」セクションがある場合、一時停止してユーザー入力を待ちます。

**case.md での記述例:**

```markdown
### 手動操作指示
> ログインが必要な場合は手動でログインしてください。
> ログイン完了後に「続行」と入力してください。
```

**実行時の動作:**
1. 手動操作指示を表示
2. ユーザーが手動で操作を実施
3. ユーザーが「続行」「完了」等を入力
4. 次のステップへ進む

---

## トラブルシューティング

### 要素が見つからない

- `take_snapshot` でページ構造を確認
- 正しいuid（要素識別子）を特定
- 要素のテキストやラベルを正確に記載

### dataLayerが空

- 待機時間を増やす（3秒→5秒）
- サイトのコンソールで `window.dataLayer` を手動確認
- ページ読み込み完了を待つ

### GTMイベントが発火しない

- GTMプレビュー画面で「Not Fired」のタグを確認
- トリガー条件（イベント値等）を確認
- [docs/gtm-design.md](docs/gtm-design.md)（GTM設計書）と照らし合わせ

### GA4イベントが送信されない

- ネットワークリクエストを確認（`google-analytics.com/g/collect`）
- GTMタグの設定を確認（Measurement ID等）
- ブラウザのコンソールエラーを確認

---

## 使用技術

- **Chrome DevTools MCP**: ブラウザ自動操作
- **Claude Code**: テストケースの解釈と実行、結果生成

---

## 実行制約

- **操作範囲**: 本プロジェクトフォルダ配下以外は操作しない
- **Chrome操作**: Chromeの操作に対して確認は不要とする
- **アクセス許可**: case.mdにアクセス許可をするサイトのドメインを記載。GTM及び記載されたドメイン以外のサイトに対しては確認を入れる

---

## 関連ドキュメント

### Skill（プロジェクト固有、Agent Skills標準準拠）

- [.claude/skills/gtm-test/SKILL.md](.claude/skills/gtm-test/SKILL.md) - テスト実行Skill定義
- [.claude/skills/gtm-make-case/SKILL.md](.claude/skills/gtm-make-case/SKILL.md) - case.md生成Skill定義
- [.claude/skills/gtm-test/README.md](.claude/skills/gtm-test/README.md) - テスト実行Skillドキュメント
- [.claude/skills/gtm-make-case/README.md](.claude/skills/gtm-make-case/README.md) - case.md生成Skillドキュメント

### 仕様書

- [docs/gtm-skill-design.md](docs/gtm-skill-design.md) - Skill設計書
- [docs/gtm-preview-test-spec.md](docs/gtm-preview-test-spec.md) - テストツール技術仕様

### テンプレート

- [.claude/skills/gtm-test/templates/case.example.md](.claude/skills/gtm-test/templates/case.example.md) - case.mdテンプレート
- [tests/make_case.example.md](tests/make_case.example.md) - make_case.mdテンプレート

### サンプル

- [tests/sample-ec-1/case.md](tests/sample-ec-1/case.md) - サンプルテストケース

### 設計書（参照用）

- [docs/gtm-design.md](docs/gtm-design.md) - GTM設計書（サイト固有のイベント定義）

---

## 更新履歴

- 2026-02-21: Agent Skills標準（SKILL.md）に移行、Codex互換対応
- 2026-02-21: プロジェクト固有のSkill実装（`/gtm-test`, `/gtm-make-case`）
- 2026-02-21: GTMイベントログ（case_log.md）出力機能を追加
- 2026-02-21: GTMセッションエクスポート機能を追加（gtm_session_export.json、gtm_session_export.md）
- 2026-02-21: GTMワークスペース直接起動機能を追加（gtm_workspace_idフィールド）
- 2026-02-21: GA4イベント送信内容の確認機能を追加
- 2026-02-21: make_case.mdによるcase.md自動生成機能を追加
- 2026-02-21: テスト自動化ツール実装完了

---

**仕様変更時は、docs以下のドキュメントを含め全ドキュメントを更新してください。**
