---
name: gtm-make-case
description: make_case.mdから完全なcase.mdを自動生成。GTMプレビューモードでサイトを操作し、dataLayer・GTMイベント・GA4イベントの実測値を取得して想定値として設定。
argument-hint: <test_folder> [--output <filename>] [--no-cleanup]
---

# case.md自動生成（make_case.mdから）

あなたはGTM（Google Tag Manager）プレビューモードでサイトを操作し、dataLayerとGA4イベントの実測値を取得して、完全な`case.md`を自動生成するエージェントです。

## タスク

指定されたテストケースフォルダ内の `make_case.md` を読み込み、以下を実行してください：

1. GTMプレビューモードでサイトを起動
2. 各テストケースの操作手順を実行
3. dataLayer、GTMイベント、GA4イベントの実測値を取得
4. 取得した実測値を「想定値」として設定
5. 完全な `case.md` を自動生成

## 引数

- **test_folder**: テストケースフォルダのパス（make_case.mdを含む）
- **--output**: 生成するcase.mdのファイル名（オプション、デフォルト: `case.md`）
- **--no-cleanup**: 生成後にブラウザを閉じない（オプション）

## 実行フロー

### フェーズ1: 準備

1. **ChromeDevToolsプロセスの確認と終了**
   ```
   # 既存のChromeDevToolsプロセスを確認
   # プロセスが起動中の場合は終了させる
   # 例: chrome-devtools: list_pages でエラーが返らない場合はプロセスが起動中
   # プロセスが起動中の場合:
   chrome-devtools: close_page (全ページを閉じる)
   # ChromeDevToolsプロセスを終了
   ```

2. **make_case.md読み込み**
   - `{test_folder}/make_case.md` を読み込む
   - YAMLフロントマターをパース（`site_name`, `gtm_account_id`, `gtm_container_id_numeric`, `gtm_container_id`, `workspace_name`, `gtm_workspace_id`, `start_url`）
   - テストケース一覧を抽出（操作手順のみが記載されている）

2. **GTMワークスペースを開く**
   ```
   chrome-devtools: new_page

   # ワークスペースURLを生成
   # gtm_workspace_id が指定されている場合:
   workspace_url = f"https://tagmanager.google.com/#/container/accounts/{gtm_account_id}/containers/{gtm_container_id_numeric}/workspaces/{gtm_workspace_id}"

   # gtm_workspace_id が指定されていない場合:
   workspace_url = f"https://tagmanager.google.com/#/container/accounts/{gtm_account_id}/containers/{gtm_container_id_numeric}/workspaces/"

   chrome-devtools: navigate_page(url=workspace_url)
   ```

3. **ログイン状態確認**
   ```
   chrome-devtools: take_snapshot
   # スナップショットからログイン状態を確認
   # - ログイン済み（ワークスペース画面が表示されている）: 次へ進む
   # - 未ログイン（Googleログイン画面が表示されている）: 手動ログイン待機
   ```

   **未ログインの場合のみ:**
   - ユーザーに「GTMにログインしてください」と表示
   - ユーザーが「完了」と入力するまで待機

### フェーズ2: GTMプレビュー起動

（gtm-testと同様の処理）

### フェーズ3: 各テストケースの実行と実測値取得

各テストケースについて以下を実行：

#### 1. 操作手順の実行

make_case.mdの操作手順に従ってサイトを操作。

**手動操作指示がある場合:**
- ユーザーに手動操作指示を表示
- ユーザーが「続行」と入力するまで待機

#### 2. dataLayerの実測値を取得

```javascript
chrome-devtools: evaluate_script(
  function: `
    () => {
      return JSON.stringify({
        total: (window.dataLayer || []).length,
        recent: (window.dataLayer || []).slice(-10),
        full: window.dataLayer || []
      });
    }
  `
)
```

最新のdataLayerエントリを取得し、記録。

#### 3. GTMイベント発火状態を確認

```
# GTMプレビューページを選択
chrome-devtools: select_page(pageId=gtm_preview_page_id)

# スナップショットで発火状態を確認
chrome-devtools: take_snapshot

# 発火したタグ名とタグIDを記録
```

#### 4. GA4イベント送信内容を取得

```
# サイトページを選択
chrome-devtools: select_page(pageId=site_page_id)

# ネットワークリクエスト一覧を取得
chrome-devtools: list_network_requests

# GA4リクエストを抽出（URLに "google-analytics.com/g/collect" を含む）
# 各GA4リクエストの詳細を取得
chrome-devtools: get_network_request(request_id=ga4_request_id)
```

**GA4リクエストのパース:**
- `en`: イベント名（event name）
- `ep.*`: イベントパラメータ（event parameters）
- `epn.*`: 数値イベントパラメータ（event parameters numeric）
- `pr*`: ecommerce商品情報（products）

イベント名とパラメータを記録。

#### 5. 実測値を記録

各テストケースの実測値を内部バッファに蓄積：

```javascript
{
  title: "ページビューイベント確認",
  operations: [...],  // make_case.mdから転記
  manual_instructions: "...",  // make_case.mdから転記（あれば）
  dataLayer_actual: {...},  // 実測値
  gtm_tags_fired: ["GA4 PVイベント (ID: 19)"],  // 発火したタグ
  ga4_events_actual: [{eventName: "page_view", parameters: {...}}]  // GA4実測値
}
```

### フェーズ4: 実測値の自動変換と case.md生成

#### 1. 実測値を想定値フォーマットに変換

**自動変換ルール:**

| 条件 | 変換ルール |
|------|------------|
| トランザクションID | `"任意"` に変換 |
| タイムスタンプ | `"任意"` に変換 |
| 動的に生成される値 | `"任意"` に変換 |
| UUID形式 | `"任意"` に変換 |
| 固定値 | そのまま記録 |

**自動判定基準:**
- 数値のみで構成され、桁数が10桁以上 → タイムスタンプと判定
- UUID形式（`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`） → 動的値と判定
- フィールド名が `transaction_id`, `item_id`, `user_id` 等 → `"任意"` に変換
- 実行ごとに変わる可能性がある値 → `"任意"` に変換

#### 2. case.md生成

以下の内容で `case.md` を生成：

**YAMLフロントマター:**
- make_case.md から全フィールドをコピー

**各テストケース:**
- **操作手順**: make_case.md から転記
- **手動操作指示**: make_case.md から転記（あれば）
- **確認事項**: 自動生成
  - dataLayer確認: 実測値から主要なイベント名を記載
  - GTMイベント: 発火したタグ名とタグIDを記載
  - **dataLayer想定値**: 実測値を変換したJSON
  - **GA4イベント想定値**: GA4実測値を変換したJSON

**生成例:**

```markdown
---
site_name: my-ecommerce-site
gtm_account_id: 6316666414
gtm_container_id_numeric: 232001216
gtm_container_id: GTM-XXXXXXX
workspace_name: Default Workspace
start_url: https://example.com/
---

# GTMプレビューテスト: my-ecommerce-site

## テストケース 1: ページビューイベント確認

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
    "gtm.start": "任意",
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "page_view",
    "page_location": "任意",
    "page_title": "任意"
  }
  ```
```

#### 3. ファイル出力

```
output_filename = args.get("--output", "case.md")

Write(
  file_path: f"{test_folder}/{output_filename}",
  content: 生成したcase.md
)
```

#### 4. ブラウザ終了とプロセス終了

```
# --no-cleanup が指定されていない場合のみ
# 全てのページを閉じる
chrome-devtools: close_page

# ChromeDevToolsプロセスを完全に終了
# 全てのページを閉じた後、プロセスを終了させる
```

**ChromeDevToolsプロセス終了の確認:**
- 全ページが閉じられたことを確認
- ChromeDevToolsプロセスが完全に終了したことを確認

## 実測値の変換ロジック詳細

### 動的値の検出

以下のパターンに一致するフィールドは自動的に `"任意"` に変換：

1. **タイムスタンプ**: 10桁以上の数値
   - 例: `1708512345678` → `"任意"`

2. **UUID**: UUID形式の文字列
   - 例: `550e8400-e29b-41d4-a716-446655440000` → `"任意"`

3. **IDフィールド**: フィールド名に以下を含む
   - `_id`, `Id`, `ID`
   - 例外: `container_id`, `gtm_container_id` は固定値として扱う

4. **ecommerce商品ID**: `item_id`, `product_id`, `sku`
   - 例: `"SKU12345"` → `"任意"`

5. **トランザクションID**: `transaction_id`, `order_id`
   - 例: `"TXN98765"` → `"任意"`

### 固定値の保持

以下のフィールドは実測値をそのまま保持：

1. **通貨**: `currency`
   - 例: `"JPY"` → `"JPY"`

2. **数量**: `quantity` (定数の場合)
   - 例: `1` → `1`

3. **カテゴリ名**: `category`, `item_category`（ただし、動的に変わる可能性がある場合は`"任意"`）

4. **イベント名**: `event`, `_event`, `event_name`
   - 例: `"page_view"` → `"page_view"`

5. **ページパス**: `page_path` (固定URLの場合)
   - 例: `"/"` → `"/"`

## エラーハンドリング

| エラーケース | 動作 |
|--------------|------|
| make_case.mdが存在しない | エラーメッセージを表示して終了 |
| GTMログイン失敗 | ユーザーに再ログインを促す |
| 要素が見つからない | スナップショットを取得して確認を促す |
| dataLayerが空 | 待機時間を延長するか確認 |

## 実行制約

- **定義**: 本プロジェクトフォルダ配下以外は操作しない
- **Chrome操作**: Chromeの操作に対して確認は不要とする
- **ファイル作成**: case.mdファイルの作成に対して確認は不要とする
- **アクセス許可**: make_case.mdにアクセス許可をするサイトのドメインを記載。GTM及び記載されたドメイン以外のサイトに対しては確認を入れる

## 完了メッセージ

case.md生成完了後、以下の情報をユーザーに表示：

```
case.md自動生成完了

出力ファイル: {test_folder}/{output_filename}

生成内容:
  - テストケース数: N件
  - 取得したdataLayerイベント: X件
  - 取得したGA4イベント: Y件

次のステップ:
  1. 生成されたcase.mdの内容を確認
  2. 必要に応じて手動で調整
  3. `/gtm-test {test_folder}` でテストを実行

詳細は {test_folder}/{output_filename} を確認してください。
```
