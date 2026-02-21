# GTMプレビューモード テスト自動化ツール 仕様書

バージョン: 1.0
作成日: 2026-02-21
対象サイト: sample-bokeboke-ec-web

## 概要

このツールは、Google Tag Manager（GTM）のプレビューモードでサイトをテストし、dataLayerの値とイベント発火を自動的に確認するためのテスト自動化システムです。

Claude CodeがChrome DevTools MCPツールを使用してブラウザを操作し、テストケースに従ってdataLayerとGTMイベントを検証します。

## システム構成

### 使用するツール

1. **Chrome DevTools MCP**
   - ブラウザ自動操作
   - ページナビゲーション、クリック、入力操作
   - JavaScript実行によるdataLayer取得
   - スナップショット・スクリーンショット取得

2. **GTM API（参照用）**
   - GTMコンテナ情報の確認
   - タグ・トリガー定義の参照

3. **Claude Code**
   - テストケースの解釈と実行
   - 結果の比較・判定
   - レポート生成

### ファイル構成

```
/Users/taku/Project/gtm-project/
├── case.md                          # テストケース定義
├── case_output.md                   # テスト結果レポート（自動生成）
├── docs/
│   ├── gtm-design.md                # GTM設計書（参照用）
│   └── gtm-preview-test-spec.md     # 本仕様書
├── claude.md                        # プロジェクト指示書（テスト実行手順を含む）
└── .mcp.json                        # MCP設定（chrome-devtools設定済み）
```

## case.md フォーマット仕様

### 基本構造

```markdown
---
YAMLフロントマター
---

# タイトル

## テストケース N: テストケース名

### 操作手順
操作のリスト

### 手動操作指示（オプション）
手動操作の指示

### 確認事項
確認するdataLayerとイベント

---

## 次のテストケース
...
```

### YAMLフロントマター

テスト実行に必要なメタ情報を定義します。

```yaml
---
site_name: sample-bokeboke-ec-web          # サイト名（識別用）
gtm_container_id: GTM-WBT2XQDS             # GTMコンテナID
workspace_name: 20260121                   # ワークスペース名またはID
start_url: https://example.com/            # テスト開始URL
---
```

| フィールド | 必須 | 説明 | 例 |
|-----------|------|------|-----|
| site_name | ○ | サイト名（レポートに使用） | sample-bokeboke-ec-web |
| gtm_container_id | ○ | GTMコンテナID | GTM-WBT2XQDS |
| workspace_name | ○ | ワークスペース名またはID | 20260121, Default Workspace |
| start_url | ○ | テスト開始URL | https://example.com/ |

### テストケースセクション

各テストケースは以下の構造で記述します：

#### 1. 操作手順

```markdown
### 操作手順
1. トップページを開く
2. 商品をクリック
3. 「カートに追加」ボタンをクリック
```

**記述ルール:**
- 番号付きリストで記述
- 1ステップ1アクションを基本とする
- URLは完全なURLを指定（例: `https://example.com/product/123`）
- 待機時間が必要な場合は明示（例: `ページが読み込まれるまで待機（3秒）`）

#### 2. 手動操作指示（オプション）

```markdown
### 手動操作指示
> ログインが必要な場合は手動でログインしてください。
> ログイン完了後に「続行」と入力してください。
```

**記述ルール:**
- 引用符（`>`）で記述
- Claude Codeがこのセクションを検出すると一時停止し、ユーザー入力を待つ
- ユーザーが「続行」「完了」等を入力すると次のステップへ進む

#### 3. 確認事項

```markdown
### 確認事項
- **dataLayer確認**: `_event: "page_view"` が存在すること
- **GTMイベント**: `GA4 PVイベント` タグ（ID: 19）が発火すること
- **想定値**:
  ```json
  {
    "_event": "page_view",
    "page_location": "https://example.com/",
    "page_path": "/"
  }
  ```
```

**記述ルール:**
- dataLayer確認: 確認するイベント名を記載
- GTMイベント: 発火すべきタグ名を記載（タグIDも記載推奨）
- 想定値: JSON形式で期待するdataLayer値を記述

### 想定値の記述ルール

#### 基本的な値の指定

```json
{
  "_event": "purchase",
  "currency": "JPY",
  "value": 10000
}
```

- 具体的な値を指定した場合、厳密一致で比較されます
- 文字列、数値、真偽値が指定可能です

#### "任意" の使用

```json
{
  "transaction_id": "任意",
  "items": [
    {
      "item_id": "任意",
      "item_name": "任意"
    }
  ]
}
```

- `"任意"` を指定すると、**値の一致ではなく、フィールドの存在のみ**を確認します
- 実装依存の値（商品ID、トランザクションID等）に使用します

#### null の使用

```json
{
  "optional_field": null
}
```

- `null` を指定すると、フィールドが存在しないことを許容します
- オプショナルなフィールドの検証に使用します

#### ネストしたオブジェクト

```json
{
  "_event": "purchase",
  "ecommerce": {
    "transaction_id": "任意",
    "value": "任意",
    "currency": "JPY",
    "items": [
      {
        "item_id": "任意",
        "quantity": 1
      }
    ]
  }
}
```

- ネストしたオブジェクトは再帰的に比較されます
- 配列の要素も個別に比較されます

## テスト実行フロー

### フェーズ1: 準備

1. **case.md読み込み**
   - YAMLフロントマターをパース
   - テストケース一覧を抽出

2. **GTM管理画面を開く**
   ```
   mcp__chrome-devtools__new_page()
   mcp__chrome-devtools__navigate_page(url="https://tagmanager.google.com/")
   ```

3. **手動ログイン待機**
   - ユーザーに「GTMにログインしてください」と表示
   - ユーザーが「完了」と入力するまで待機

### フェーズ2: GTMプレビュー起動

1. **ワークスペース選択**
   ```
   mcp__chrome-devtools__take_snapshot()
   # スナップショットからコンテナ/ワークスペースの要素を特定
   mcp__chrome-devtools__click(uid="workspace-element-uid")
   ```

2. **プレビューモード起動**
   ```
   # 「プレビュー」ボタンをクリック
   mcp__chrome-devtools__click(uid="preview-button-uid")

   # サイトURLを入力
   mcp__chrome-devtools__fill(uid="url-input-uid", value=start_url)

   # 「プレビューに接続」をクリック
   mcp__chrome-devtools__click(uid="connect-button-uid")
   ```

3. **タブ管理**
   ```
   mcp__chrome-devtools__list_pages()
   # サイトページとGTMプレビューページのIDを記録
   ```

### フェーズ3: テスト実行（ケースごと）

各テストケースについて以下を実行：

#### 1. 操作手順の実行

```
# サイトページを選択
mcp__chrome-devtools__select_page(pageId=site_page_id)

# 操作を実行（例: ページ移動）
mcp__chrome-devtools__navigate_page(
  type="url",
  url="https://example.com/product/123"
)

# 操作を実行（例: クリック）
mcp__chrome-devtools__take_snapshot()
mcp__chrome-devtools__click(uid="add-to-cart-button-uid")

# 待機（3秒）
sleep(3)
```

**手動操作指示がある場合:**
- ユーザーに手動操作指示を表示
- ユーザーが「続行」と入力するまで待機

#### 2. dataLayer取得

```javascript
mcp__chrome-devtools__evaluate_script(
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

**取得データ:**
- `total`: dataLayer配列の総件数
- `recent`: 最新10件のdataLayer
- `full`: 完全なdataLayer配列

#### 3. dataLayer検証

取得したdataLayerと想定値を比較：

1. dataLayer配列を最新から順に走査
2. 想定値のイベント（`_event`）に一致するエントリを検索
3. 各フィールドについて：
   - `"任意"`: 存在チェックのみ
   - `null`: 存在しないことを許容
   - 具体的な値: 厳密一致
4. 比較結果を記録: `{key, expected, actual, result: 'OK'|'NG'}`

#### 4. GTMイベント確認

```
# GTMプレビューページを選択
mcp__chrome-devtools__select_page(pageId=gtm_preview_page_id)

# スナップショットで発火状態を確認
mcp__chrome-devtools__take_snapshot()

# スクリーンショット取得（オプション）
mcp__chrome-devtools__take_screenshot()
```

**確認内容:**
- 対象タグが「Fired」状態になっているか
- タグ発火のタイミング
- エラーの有無

#### 5. GA4イベント送信内容の確認

GA4への実際の送信内容を確認するため、ネットワークリクエストをキャプチャします。

```
# サイトページを選択
mcp__chrome-devtools__select_page(pageId=site_page_id)

# ネットワークリクエスト一覧を取得
mcp__chrome-devtools__list_network_requests()

# GA4リクエストを抽出（URLに "google-analytics.com" を含む）
# 例: https://www.google-analytics.com/g/collect
# 例: https://www.google-analytics.com/mp/collect

# 各GA4リクエストの詳細を取得
mcp__chrome-devtools__get_network_request(request_id=ga4_request_id)
```

**GA4リクエストのパース:**

GA4 Measurement Protocol v4のリクエストは以下の形式です：

```
POST https://www.google-analytics.com/g/collect?v=2&...
Content-Type: text/plain

en=page_view&ep.page_title=Example&...
```

または

```
GET https://www.google-analytics.com/g/collect?v=2&en=page_view&ep.page_title=Example&...
```

**主要なパラメータ:**
- `en`: イベント名（event name）
  - 例: `page_view`, `add_to_cart`, `purchase`
- `ep.*`: イベントパラメータ（event parameters）
  - 例: `ep.page_title`, `ep.page_location`, `ep.currency`
- `epn.*`: 数値イベントパラメータ（event parameters numeric）
  - 例: `epn.value`, `epn.quantity`
- `pr*`: ecommerce商品情報（products）
  - 例: `pr1id`, `pr1nm`, `pr1pr`（product 1 id, name, price）
- `_ee`: ecommerceイベント追加情報

**確認処理:**

1. ネットワークリクエスト一覧から GA4 リクエストをフィルタリング
2. 各リクエストのURLクエリパラメータまたはボディを解析
3. イベント名（`en`）とパラメータ（`ep.*`, `epn.*`等）を抽出
4. 想定値と比較
5. 比較結果を記録: `{key, expected, actual, result: 'OK'|'NG'}`

#### 6. 結果記録

各テストケースの結果を内部バッファに蓄積：

```javascript
{
  title: "ページビューイベント確認",
  status: "PASS" | "FAIL" | "SKIP",
  log: [
    "14:30:01 トップページに移動",
    "14:30:04 dataLayer取得完了（14件）",
    "14:30:04 GTMプレビュー確認: GA4 PVイベント Fired",
    "14:30:05 GA4イベント送信確認完了（2件）"
  ],
  dataLayer: [...],
  comparison: [
    {key: "_event", expected: "page_view", actual: "page_view", result: "OK"},
    {key: "page_path", expected: "/", actual: "/", result: "OK"}
  ],
  ga4Events: [
    {
      eventName: "page_view",
      parameters: {
        "page_title": "Example Page",
        "page_location": "https://example.com/",
        ...
      }
    }
  ],
  ga4Comparison: [
    {key: "event_name", expected: "page_view", actual: "page_view", result: "OK"},
    {key: "page_location", expected: "https://example.com/", actual: "https://example.com/", result: "OK"}
  ],
  diff: "" // FAILの場合に差分を記録
}
```

### フェーズ4: 結果出力

全テストケースの実行完了後、`case_output.md`を生成：

```
Write(
  file_path: "/Users/taku/Project/gtm-project/case_output.md",
  content: Markdown形式のレポート
)
```

## case_output.md フォーマット

### 基本構造

```markdown
# GTMプレビューテスト 結果レポート

- 実行日時: YYYY-MM-DD HH:MM:SS
- サイト: サイト名
- GTMコンテナ: コンテナID
- ワークスペース: ワークスペース名
- 結果サマリー: N件中 X件 PASS / Y件 FAIL / Z件 SKIP

---

## テストケース N: テストケース名 — PASS/FAIL/SKIP

### 実行ログ
- HH:MM:SS 操作内容
- HH:MM:SS 操作内容

### 確認したdataLayer（最新3件）
```json
[...]
```

### 想定値との比較（dataLayer）
| 確認項目 | 想定値 | 実測値 | 判定 |
|---------|--------|--------|------|
| _event | "page_view" | "page_view" | OK |

### GA4イベント送信内容
```json
[
  {
    "eventName": "page_view",
    "parameters": {
      "page_title": "Example Page",
      "page_location": "https://example.com/",
      "page_path": "/"
    }
  }
]
```

### 想定値との比較（GA4）
| 確認項目 | 想定値 | 実測値 | 判定 |
|---------|--------|--------|------|
| event_name | "page_view" | "page_view" | OK |
| page_location | "https://example.com/" | "https://example.com/" | OK |

### 差分（FAILの場合のみ）
差分の説明

---

（次のテストケース）
```

### セクション詳細

#### ヘッダー

```markdown
# GTMプレビューテスト 結果レポート

- 実行日時: 2026-02-21 14:35:00
- サイト: sample-bokeboke-ec-web
- GTMコンテナ: GTM-WBT2XQDS
- ワークスペース: 20260121
- 結果サマリー: 6件中 5件 PASS / 1件 FAIL / 0件 SKIP
```

#### テストケース結果

**PASS の場合:**
```markdown
## テストケース 1: ページビューイベント確認 — PASS

### 実行ログ
- 14:30:01 トップページに移動
- 14:30:04 dataLayer取得完了（14件）
- 14:30:04 GTMプレビュー確認: GA4 PVイベント Fired
- 14:30:05 GA4イベント送信確認完了（2件）

### 確認したdataLayer（最新3件）
```json
[
  {"event": "gtm.js", "gtm.start": 1708481400000},
  {"_event": "page_view", "page_location": "https://example.com/", "page_path": "/"},
  {"event": "collectfp_ready"}
]
```

### 想定値との比較（dataLayer）
| 確認項目 | 想定値 | 実測値 | 判定 |
|---------|--------|--------|------|
| _event | "page_view" | "page_view" | OK |
| page_location | "https://example.com/" | "https://example.com/" | OK |
| page_path | "/" | "/" | OK |

### GA4イベント送信内容
```json
[
  {
    "eventName": "page_view",
    "parameters": {
      "page_title": "Example Site - Home",
      "page_location": "https://example.com/",
      "page_path": "/",
      "engagement_time_msec": "100"
    }
  }
]
```

### 想定値との比較（GA4）
| 確認項目 | 想定値 | 実測値 | 判定 |
|---------|--------|--------|------|
| event_name | "page_view" | "page_view" | OK |
| page_location | "https://example.com/" | "https://example.com/" | OK |
| page_path | "/" | "/" | OK |
```

**FAIL の場合:**
```markdown
## テストケース 2: カート追加 — FAIL

### 実行ログ
- 14:31:00 商品詳細ページに移動
- 14:31:02 「カートに追加」ボタンをクリック
- 14:31:05 dataLayer取得完了（17件）
- 14:31:05 GTMプレビュー確認: GA4 - Add to Cart Fired
- 14:31:06 GA4イベント送信確認完了（1件）

### 確認したdataLayer（最新3件）
```json
[
  {"_event": "add_to_cart", "ecommerce": {"items": [{"item_id": "SKU001", "quantity": 1}]}}
]
```

### 想定値との比較（dataLayer）
| 確認項目 | 想定値 | 実測値 | 判定 |
|---------|--------|--------|------|
| _event | "add_to_cart" | "add_to_cart" | OK |
| ecommerce.items[0].item_id | 任意 | "SKU001" | OK |
| ecommerce.currency | "JPY" | (未定義) | NG |
| ecommerce.value | 任意 | (未定義) | NG |

### GA4イベント送信内容
```json
[
  {
    "eventName": "add_to_cart",
    "parameters": {
      "items": [
        {
          "item_id": "SKU001",
          "quantity": "1"
        }
      ]
    }
  }
]
```

### 想定値との比較（GA4）
| 確認項目 | 想定値 | 実測値 | 判定 |
|---------|--------|--------|------|
| event_name | "add_to_cart" | "add_to_cart" | OK |
| currency | "JPY" | (未定義) | NG |
| value | 任意 | (未定義) | NG |

### 差分
- `currency` が GA4イベントに含まれていません
- `value` が GA4イベントに含まれていません
- dataLayer: `ecommerce.currency`, `ecommerce.value` が未定義
- ECデータの push 実装を確認してください
```

**SKIP の場合:**
```markdown
## テストケース 3: 購入完了 — SKIP

### スキップ理由
手動操作（注文情報入力）待ち中にタイムアウトが発生しました。
```

## 使用方法

### 1. テストケース定義

1. [case.md](case.md)を開く
2. YAMLフロントマターを実際のサイト情報に更新
3. テストケースを追加・編集

### 2. テスト実行

Claude Codeに以下のように指示：

```
case.mdに従ってGTMプレビューテストを実行してください
```

### 3. 結果確認

テスト実行後、`case_output.md`が生成されます。

1. サマリーで全体の成功率を確認
2. 各テストケースの詳細を確認
3. FAILがあれば差分を確認し、実装を修正

## トラブルシューティング

### GTM管理画面でログインできない

**原因:** 2要素認証、CAPTCHA等
**対処:** 手動でログインを完了させてから「完了」と入力

### 要素が見つからない（uidエラー）

**原因:** ページ構造が変わった、要素が非表示
**対処:**
1. `take_snapshot`でページ構造を確認
2. 正しいuidを特定
3. テストケースの操作手順を調整

### dataLayerが空

**原因:** ページ読み込みタイミング、実装不備
**対処:**
1. 待機時間を増やす（3秒→5秒）
2. サイトのコンソールでdataLayerを手動確認
3. GTMタグの発火条件を確認

### GTMイベントが発火しない

**原因:** トリガー条件不一致、タグ設定ミス
**対処:**
1. GTMプレビュー画面で「Not Fired」のタグを確認
2. トリガー条件（`_event`値等）を確認
3. GTM設計書と照らし合わせ

## 参考資料

- [GTM設計書](gtm-design.md) - サイト固有のGTMイベント定義
- [claude.md](../claude.md) - プロジェクト全体の指示書
- Chrome DevTools MCP ドキュメント
- Google Tag Manager API ドキュメント

## 更新履歴

- 2026-02-21: 初版作成
