GoogleTagManagerのタグ確認ツールの作成

# 概要
GoogleTagManagerの設定後、プレビューモードでサイトを立ち上げ、指定した動作で遷移し、テストケースに則り確認します。テストケースの実施の中で以下を確認します：
- dataLayerの内容の確認
- GTMイベントが発行されているかの確認
- **GA4への実際の送信内容の確認**（ネットワークリクエストをキャプチャ）

# GTMプレビューモードでのテスト実行

## 環境定義
- テスト用ルートフォルダを作成
- テストごとにルート配下にフォルダを作成。複数のテストを作成できるようにする
- 1テストケースフォルダ内にcase.mdを配置。本テストケースに基づいて実行する
- フォルダ名を指定して、テストケースを実行する
- ケースの実行結果を保存する結果フォルダを作成
  実行した日次を基準にoutput_yyyymmddyymmssフォルダを作成し、格納する。
  実行毎に結果フォルダを作成

## GTMアカウント情報の取得方法

GTMのアカウントID、コンテナID（数値）、ワークスペースIDは、GTM管理画面のURLから取得できます：

```
https://tagmanager.google.com/#/container/accounts/6316666414/containers/232001216/workspaces/15
                                                     ↑アカウントID      ↑コンテナID(数値)        ↑ワークスペースID
```

**必要な情報:**
- **gtm_account_id**: アカウントID（数値、例: `6316666414`）
- **gtm_container_id_numeric**: コンテナID（数値形式、例: `232001216`）
- **gtm_container_id**: コンテナID（`GTM-`形式、例: `GTM-WBT2XQDS`）
- **workspace_name**: ワークスペース名（例: `Default Workspace`, `20260121`）
- **gtm_workspace_id**（オプション）: ワークスペースID（数値、例: `15`）- 指定した場合は直接ワークスペースを開く


## テストの開始方法

`case.md` にテストケースを記載した後、Claude Codeに以下のように指示してください：

```
case.mdに従ってGTMプレビューテストを実行してください
```

## テスト実行の流れ

1. **case.md を読み込み**
   - メタ情報（サイト名、GTMコンテナID、ワークスペース名、起動URL）を把握
   - テストケース一覧を抽出

2. **Chrome DevTools MCPでGTMワークスペースを開く**
   - `gtm_account_id` と `gtm_container_id_numeric` を使ってワークスペースURLを生成
   - `gtm_workspace_id` が指定されている場合:
     - `https://tagmanager.google.com/#/container/accounts/{account_id}/containers/{container_id_numeric}/workspaces/{workspace_id}` を直接開く
   - `gtm_workspace_id` が指定されていない場合:
     - `https://tagmanager.google.com/#/container/accounts/{account_id}/containers/{container_id_numeric}/workspaces/` を開く
     - ワークスペース一覧から `workspace_name` に一致するワークスペースを選択

3. **GTMログイン（手動）を待機**
   - ユーザーに「GTMにログインしてください」と表示
   - ログイン完了後に「完了」と入力することで次へ進む

4. **プレビューモードを起動**
   - プレビューボタンをクリック
   - サイトURL（起動URL）を自動入力
   - プレビューからサイト起動

5. **各テストケースを実行**
   - 操作手順に従ってサイトを操作（ページ移動、クリック、入力等）
   - 手動操作指示がある場合は一時停止してユーザー入力を待つ
   - dataLayerを取得して想定値と比較
   - GTMプレビュー画面でイベント発火を確認
   - **GA4イベント送信内容を確認**
     - ネットワークリクエストから GA4 への送信を抽出
     - イベント名とパラメータを解析
     - 想定値と比較
   - 結果を記録（PASS/FAIL/SKIP）

6. **GTMイベントログの取得と出力**
   - GTMプレビュー画面から発生したイベント情報を取得
   - case_log.mdとしてoutputフォルダに出力
     - 番号（発生順序）
     - イベント名
     - API呼び出し
     - 配信されたタグ（タグ名とID）
     - 変数（変数名と値）

7. **GTMセッションのエクスポート**
   - GTMプレビュー画面で「セッションをエクスポート」を実施
   - エクスポートしたJSONファイルを `gtm_session_export.json` として保存
   - JSONファイルをMarkdown形式に変換し `gtm_session_export.md` として保存
     - セッション情報の概要
     - 発生したイベント一覧
     - 発火したタグの詳細
     - 変数の値
     - 読みやすい表形式で整形

8. **結果を出力**
   - 全テストケースの実行ログ
   - dataLayerの実測値
   - **GA4イベント送信内容**
   - 想定値との比較表（dataLayerとGA4）
   - 差分（FAILの場合）

9. ** ブラウザプロセスの終了 **
   - Chrome Dev Toolのプロセスが残っていたらプロセスを終了させる

## 関連ファイル

### case.md - テストケース定義
YAMLフロントマター + Markdownセクション形式でテストケースを定義します。

**YAMLフロントマター:**
```yaml
---
site_name: sample-bokeboke-ec-web                       # サイト名（識別用）
gtm_account_id: 6316666414                              # GTMアカウントID（数値）
gtm_container_id_numeric: 232001216                     # GTMコンテナID（数値形式）
gtm_container_id: GTM-WBT2XQDS                          # GTMコンテナID（GTM-形式）
workspace_name: 20260121                                # ワークスペース名
gtm_workspace_id: 15                                    # ワークスペースID（オプション、直接開く場合）
start_url: https://sample-bokeboke-ec-web.example.com/  # テスト開始URL
---
```

**注意**: `gtm_workspace_id` を指定した場合、ワークスペースを直接開きます。指定しない場合は `workspace_name` を使ってワークスペースを検索・選択します。

**テストケースセクション:**
- **操作手順**: 実行する操作のリスト
- **手動操作指示**（オプション）: ログイン等の手動操作が必要な場合の指示
- **確認事項**: dataLayerの想定値、GTMイベント、**GA4イベント送信内容の想定値**

詳細は [case.md](case.md) のテンプレートを参照してください。

### case_output.md - テスト結果レポート（自動生成）
テスト実行後に自動生成されるMarkdown形式のレポートです。

**含まれる情報:**
- 実行日時、サイト名、GTMコンテナ情報
- 結果サマリー（PASS/FAIL/SKIP件数）
- 各テストケースの詳細結果
  - 実行ログ
  - 確認したdataLayer
  - **GA4イベント送信内容**（イベント名とパラメータ）
  - 想定値との比較表（dataLayerとGA4）
  - 差分（FAILの場合）

### case_log.md - GTMイベントログ（自動生成）
テスト実行中に発生したGTMイベントの詳細を記録したMarkdown形式のログです。

**出力先:** `output_yyyymmddhhmmss/case_log.md`

**含まれる情報:**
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

### gtm_session_export.json - GTMセッションエクスポート（自動生成）
GTMプレビューモードから「セッションをエクスポート」機能で取得した生のJSONデータです。

**出力先:** `output_yyyymmddhhmmss/gtm_session_export.json`

**含まれる情報:**
- セッション全体の詳細情報（GTMが提供する完全なデータ）
- イベント発火履歴
- タグの実行状態
- 変数の値
- トリガーの評価結果

### gtm_session_export.md - GTMセッションエクスポート（Markdown形式、自動生成）
`gtm_session_export.json` を読みやすいMarkdown形式に変換したファイルです。

**出力先:** `output_yyyymmddhhmmss/gtm_session_export.md`

**含まれる情報:**
- **セッション概要**
  - セッションID
  - コンテナ情報
  - エクスポート日時
- **イベント一覧**（テーブル形式）
  - イベント番号、イベント名、発生時刻
- **発火したタグ**（テーブル形式）
  - タグ名、タグID、発火したイベント、実行結果
- **変数の値**（セクション別）
  - Built-in変数
  - ユーザー定義変数
  - DataLayer変数
- **トリガー評価結果**
  - トリガー名、評価結果（true/false）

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

### docs/gtm-preview-test-spec.md - 仕様書
テストツールの詳細仕様を記載したドキュメントです。

**含まれる情報:**
- case.mdフォーマット仕様
- 実行フロー詳細
- dataLayer検証ロジック
- case_output.md出力形式
- トラブルシューティング

詳細は [docs/gtm-preview-test-spec.md](docs/gtm-preview-test-spec.md) を参照してください。

### docs/gtm-design.md - GTM設計書（参照用）
サイト固有のGTMイベント定義（`_event`値、タグ名、ecommerceスキーマ等）を記載しています。
case.mdのテストケース作成時に参照してください。

## 想定値の記述ルール

### 具体的な値
```json
{
  "_event": "page_view",
  "page_path": "/",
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
実装依存の値（商品ID、トランザクションID等）に使用します。

### null の使用
```json
{
  "optional_field": null
}
```
`null` を指定すると、フィールドが存在しないことを許容します。
オプショナルなフィールドの検証に使用します。

## GA4イベント送信内容の確認

テスト実行中、ブラウザからGA4へ送信されるネットワークリクエストをキャプチャし、実際の送信内容を確認します。

### GA4イベントの取得方法

1. **ネットワークリクエストのキャプチャ**
   - Chrome DevTools MCPの `list_network_requests` でリクエスト一覧を取得
   - URLに `google-analytics.com/g/collect` または `/mp/collect` を含むリクエストを抽出

2. **イベントパラメータの解析**
   - `get_network_request` で詳細を取得
   - URLパラメータまたはリクエストボディから以下を抽出:
     - `en`: イベント名（例: `page_view`, `add_to_cart`, `purchase`）
     - `ep.*`: イベントパラメータ（例: `ep.page_title`, `ep.currency`）
     - `epn.*`: 数値パラメータ（例: `epn.value`, `epn.quantity`）
     - `pr*`: 商品情報（例: `pr1id`, `pr1nm`, `pr1pr`）

### GA4想定値の記述

case.mdの「確認事項」セクションに、GA4イベントの想定値を記述できます：

```markdown
### 確認事項
- **dataLayer確認**: `_event: "page_view"` が存在すること
- **GTMイベント**: `GA4 PVイベント` タグ（ID: 19）が発火すること
- **dataLayer想定値**:
  ```json
  {
    "_event": "page_view",
    "page_path": "/"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "page_view",
    "page_location": "https://example.com/",
    "page_path": "/"
  }
  ```
```

**GA4想定値の記述ルール:**
- dataLayer想定値と同様に、`"任意"` と `null` が使用可能
- `event_name` フィールドでイベント名を指定
- その他のフィールドは GA4 Measurement Protocol のパラメータ名を使用
  - `page_location`, `page_title`, `currency`, `value`, `items` など

## 手動操作待ちの実装

テストケースに「手動操作指示」セクションがある場合、Claude Codeは一時停止してユーザー入力を待ちます。

**case.md での記述例:**
```markdown
### 手動操作指示
> ログインが必要な場合は手動でログインしてください。
> ログイン完了後に「続行」と入力してください。
```

**実行時の動作:**
1. Claude Codeが手動操作指示を表示
2. ユーザーが手動で操作を実施
3. ユーザーが「続行」「完了」等を入力
4. Claude Codeが次のステップへ進む

## トラブルシューティング

### 要素が見つからない
- `take_snapshot`でページ構造を確認
- 正しいuid（要素識別子）を特定

### dataLayerが空
- 待機時間を増やす（3秒→5秒）
- サイトのコンソールでdataLayerを手動確認

### GTMイベントが発火しない
- GTMプレビュー画面で「Not Fired」のタグを確認
- トリガー条件（`_event`値等）を確認
- GTM設計書と照らし合わせ

## 使用技術

- **Chrome DevTools MCP**: ブラウザ自動操作
- **Claude Code**: テストケースの解釈と実行、結果生成

## 定義
- 本プロジェクトフォルダ配下以外は操作しない
- Chromeの操作に対して確認は不要とする
- case.mdにはアクセス許可をするサイトのドメインを記載。GTM及び記載されたドメイン以外のサイトに対しては確認を入れる


# case.mdの作成ツール

## 概要

現在のサイトの状態を「正」として、case.mdを自動生成するツールです。
make_case.mdに操作手順のみを記載すれば、Claude Codeが実際にサイトを操作し、
dataLayer、GTMイベント、GA4イベントの実測値を取得して、完全なcase.mdを自動生成します。

## 使用方法

### 1. make_case.mdの作成

テンプレート `tests/make_case.example.md` を参考に、make_case.mdを作成します。

**必要な情報:**
- サイトとGTMの基本情報（YAMLフロントマター）
- 各テストケースの操作手順のみ

**記載不要な情報:**
- dataLayerの想定値（自動取得）
- GTMイベントの詳細（自動確認）
- GA4イベントの想定値（自動取得）

**make_case.md の例:**
```markdown
---
site_name: my-ecommerce-site
gtm_account_id: 6316666414
gtm_container_id_numeric: 232001216
gtm_container_id: GTM-XXXXXXX
workspace_name: Default Workspace
gtm_workspace_id: 15                        # オプション: 直接ワークスペースを開く場合
start_url: https://example.com/
---

## テストケース 1: ページビュー
### 操作手順
1. トップページを開く
2. 待機（3秒）

## テストケース 2: 商品詳細ページ
### 操作手順
1. 「商品A」をクリック
2. 待機（3秒）
```

### 2. case.mdの自動生成

Claude Codeに以下のように指示します：

```
make_case.mdの内容でcase.mdを作成して
```

### 3. 実行プロセス

Claude Codeが以下を自動的に実行します：

1. **GTMプレビューモードの起動**
   - GTM管理画面を開く
   - 指定ワークスペースでプレビューを起動
   - サイトを起動

2. **各テストケースの実行**
   - make_case.mdの操作手順に従ってサイトを操作
   - 各操作後に以下を自動取得:
     - dataLayerの内容
     - GTMイベント発火状態
     - GA4イベント送信内容（ネットワークリクエスト）

3. **case.mdの生成**
   - 取得した実測値を「想定値」として設定
   - 実装依存の値（商品ID、トランザクションID等）は自動的に「任意」に設定
   - 完全なcase.mdを生成

### 4. 生成されるcase.mdの内容

自動生成されるcase.mdには以下が含まれます：

```markdown
---
site_name: my-ecommerce-site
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
- **dataLayer確認**: `event: "gtm.js"` が存在すること
- **GTMイベント**: `GA4 PVイベント` タグ（ID: 19）が発火すること
- **dataLayer想定値**:
  ```json
  {
    "event": "gtm.js",
    "gtm.start": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "page_view",
    "page_location": "https://example.com/",
    "page_title": "ホームページ"
  }
  ```
```

## 利用シーン

### 初回テストケース作成時
- サイトの現在の実装を基準としたテストケースを素早く作成

### GTM設定変更後の検証
- 設定変更後の新しい状態を「正」としてテストケースを更新

### リグレッションテスト
- 定期的に現在の状態を取得し、意図しない変更がないか確認

## 注意事項

- **テスト環境での実行**: 購入処理などを含む場合、テスト環境で実行してください
- **手動操作**: ログインなど、自動化が難しい操作は「手動操作指示」セクションで指示できます
- **データのクリーニング**: 生成されたcase.mdは、必要に応じて手動で調整してください

## テンプレート

詳細なテンプレートは [tests/make_case.example.md](tests/make_case.example.md) を参照してください。

#汎用化
本処理を、各種サイトでのテストで使えるようにする
環境依存しない形にする

## 初期セットアップドキュメントの作成

## 新機関共用のサンプルとテンプレートの作成
- サンプルは現在のsample-ec-1をベース
- テンプレートを作成する

# 更新履歴

- 2026-02-21: テスト自動化ツール実装完了
- 2026-02-21: GA4イベント送信内容の確認機能を追加
- 2026-02-21: make_case.mdによるcase.md自動生成機能の仕様を追加
- 2026-02-21: GTMワークスペース直接起動機能を追加（gtm_account_id、gtm_container_id_numeric、gtm_workspace_idフィールド）
- 2026-02-21: GTMイベントログ（case_log.md）出力機能を追加
- 2026-02-21: GTMセッションエクスポート機能を追加（gtm_session_export.json、gtm_session_export.md）

各仕様に変更が発生した際には、docs以下のドキュメントを含め全ドキュメントを更新する
