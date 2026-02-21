---
site_name: your-site-name                                    # サイト名（識別用）
gtm_account_id: 6316666414                                   # GTMアカウントID（数値）
gtm_container_id_numeric: 232001216                          # GTMコンテナID（数値形式）
gtm_container_id: GTM-XXXXXXX                                # GTMコンテナID（GTM-形式）
workspace_name: Default Workspace                            # ワークスペース名
# gtm_workspace_id: 15                                       # ワークスペースID（オプション: 直接開く場合にコメント解除）
start_url: https://example.com/                              # テスト開始URL
---

# GTMプレビューテスト: your-site-name

> このファイルはGTMプレビューモードでのテスト自動化用のテストケース定義です。
> 各テストケースの操作手順と確認事項を記載してください。

## アカウント情報の取得方法

GTM管理画面のURLから必要な情報を取得できます：

```
https://tagmanager.google.com/#/container/accounts/6316666414/containers/232001216/workspaces/15
                                                     ↑アカウントID      ↑コンテナID(数値)        ↑ワークスペースID
```

- **gtm_account_id**: アカウントID（数値）
- **gtm_container_id_numeric**: コンテナID（数値形式）
- **gtm_container_id**: コンテナID（`GTM-`形式、タグで使用）
- **workspace_name**: ワークスペース名（検索用）
- **gtm_workspace_id**: ワークスペースID（オプション: 直接ワークスペースを開く場合に指定）

**注意**: `gtm_workspace_id` を指定すると、ワークスペースを直接開きます。指定しない場合は `workspace_name` からワークスペースを検索します。

---

## テストケース 1: ページビューイベント確認

### 操作手順
1. トップページ（起動時URL）を開く
2. ページが完全に読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: GTM標準イベント（`event: "gtm.js"`, `event: "gtm.dom"` 等）が存在すること
- **GTMイベント**: `GA4 PVイベント` タグ（ID: XX）が発火すること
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

### 備考
- GTM標準イベント（`gtm.js`, `gtm.dom`）でGA4 PVイベントタグがトリガーされる場合が多いです

---

## テストケース 2: 商品詳細ページ - View Item

### 操作手順
1. 商品詳細ページに移動: 「商品名」をクリック
2. ページが読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: `event: "view_item"` が存在すること
- **GTMイベント**: `GA4 - View Item` タグ（ID: XX）が発火すること
- **dataLayer想定値**:
  ```json
  {
    "event": "view_item",
    "ecommerce": {
      "currency": "JPY",
      "value": "任意",
      "items": [
        {
          "item_id": "任意",
          "item_name": "任意",
          "item_category": "任意",
          "price": "任意",
          "quantity": 1
        }
      ]
    }
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "view_item",
    "currency": "JPY",
    "value": "任意",
    "items": [
      {
        "item_id": "任意",
        "item_name": "任意",
        "price": "任意",
        "quantity": "1"
      }
    ]
  }
  ```

### 備考
- ecommerceデータの構造はGA4 Enhanced Ecommerce仕様に準拠

---

## テストケース 3: カート追加 - Add to Cart

### 操作手順
1. 商品詳細ページで「カートに追加」ボタンをクリック
2. 待機（3秒）

### 確認事項
- **dataLayer確認**: `event: "add_to_cart"` が存在すること
- **GTMイベント**: `GA4 - Add to Cart` タグ（ID: XX）が発火すること
- **dataLayer想定値**:
  ```json
  {
    "event": "add_to_cart",
    "ecommerce": {
      "currency": "JPY",
      "value": "任意",
      "items": [
        {
          "item_id": "任意",
          "item_name": "任意",
          "price": "任意",
          "quantity": 1
        }
      ]
    }
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "add_to_cart",
    "currency": "JPY",
    "value": "任意",
    "items": [
      {
        "item_id": "任意",
        "item_name": "任意",
        "price": "任意",
        "quantity": "1"
      }
    ]
  }
  ```

---

## テストケース 4: チェックアウト開始 - Begin Checkout

### 操作手順
1. カートアイコンをクリック
2. 「購入手続きへ進む」ボタンをクリック
3. 待機（3秒）

### 手動操作指示（必要な場合）
> ログインが必要な場合は手動でログインしてください。
> ログイン完了後に「続行」と入力してください。

### 確認事項
- **dataLayer確認**: `event: "begin_checkout"` が存在すること
- **GTMイベント**: `GA4 - Begin Checkout` タグ（ID: XX）が発火すること
- **dataLayer想定値**:
  ```json
  {
    "event": "begin_checkout",
    "ecommerce": {
      "currency": "JPY",
      "value": "任意",
      "items": [
        {
          "item_id": "任意",
          "item_name": "任意",
          "price": "任意",
          "quantity": "任意"
        }
      ]
    }
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "begin_checkout",
    "currency": "JPY",
    "value": "任意",
    "items": "任意"
  }
  ```

---

## テストケース 5: 購入完了 - Purchase

### 操作手順
1. チェックアウトフォームに必要情報を入力
   - 氏名: テスト 太郎
   - メールアドレス: test@example.com
   - 住所: 東京都渋谷区1-1-1
2. 「注文を確定」ボタンをクリック
3. 購入完了ページが表示されるまで待機（5秒）

### 手動操作指示
> **重要**: このテストはテスト環境でのみ実行してください。
> 本番環境での実行は避けてください。

### 確認事項
- **dataLayer確認**: `event: "purchase"` が存在すること
- **GTMイベント**: `GA4 - Purchase` タグ（ID: XX）が発火すること
- **dataLayer想定値**:
  ```json
  {
    "event": "purchase",
    "ecommerce": {
      "transaction_id": "任意",
      "value": "任意",
      "currency": "JPY",
      "tax": "任意",
      "shipping": "任意",
      "items": [
        {
          "item_id": "任意",
          "item_name": "任意",
          "price": "任意",
          "quantity": "任意"
        }
      ]
    }
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "purchase",
    "transaction_id": "任意",
    "value": "任意",
    "currency": "JPY",
    "tax": "任意",
    "shipping": "任意",
    "items": "任意"
  }
  ```

### 備考
- トランザクションIDは一意である必要があります

---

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

---

## 使用方法

### テスト実行
Claude Codeに以下のように指示してください：

```
/gtm-test tests/your-test-folder
```

または

```
case.mdに従ってGTMプレビューテストを実行してください
```

### 出力ファイル
テスト実行後、以下のファイルが `output_yyyymmddHHMMSS/` フォルダに生成されます：

1. **case_output.md** - テスト結果レポート
2. **case_log.md** - GTMイベントログ
3. **gtm_session_export.json** - GTMセッションエクスポート（JSON）
4. **gtm_session_export.md** - GTMセッションエクスポート（Markdown）

---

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
