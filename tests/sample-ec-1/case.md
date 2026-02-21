---
site_name: sample-bokeboke-ec-web
gtm_account_id: 6316666414                              # GTMアカウントID（数値）
gtm_container_id_numeric: 232001216                     # GTMコンテナID（数値形式）
gtm_container_id: GTM-WBT2XQDS                          # GTMコンテナID（GTM-形式）
workspace_name: Default Workspace
# gtm_workspace_id: 15                                  # ワークスペースID（オプション: 直接開く場合にコメント解除）
start_url: https://sample-bokeboke-ec.evangelize.jp/
---

# GTMプレビューテスト: sample-bokeboke-ec-web

> このファイルはGTMプレビューモードでのテスト自動化用のテストケース定義です。
> 各テストケースの操作手順と確認事項を記載してください。

## テストケース 1: ページビューイベント確認

### 操作手順
1. トップページ（起動時URL）を開く
2. ページが完全に読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: GTM標準イベント（`event: "gtm.js"`, `event: "gtm.dom"` 等）が存在すること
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

### 備考
- このサイトではGTM標準イベント（`gtm.js`, `gtm.dom`）でGA4 PVイベントタグがトリガーされます
- カスタムの`page_view`イベントは使用していません

## テストケース 2: 商品カテゴリページ - Select Category

### 操作手順
1. 商品カテゴリページに移動: “カテゴリから探す”の”トップス”をクリック
2. ページが読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: `event: “select_category”` が存在すること
- **GTMイベント**: カテゴリ選択イベントは発火するが、`GA4 - View Item` タグは発火しない
- **想定値**:
  ```json
  {
    “event”: “select_category”,
    “category_id”: “任意”,
    “category_name”: “任意”,
    “source”: “任意”
  }
  ```

### 備考
- このサイトではカテゴリページで`select_category`イベントを使用
- `view_item`イベントは商品詳細ページでのみ発火します

---
## テストケース 3: 商品詳細ページ - View Item

### 操作手順
1. 商品詳細ページに移動: 「ベーシック コットン Tシャツ」をクリック
2. ページが読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: `event: "view_item"` が存在すること
- **GTMイベント**: `GA4 - View Item` タグ（ID: 43）が発火すること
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
          "item_brand": "任意",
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
        "item_category": "任意",
        "item_brand": "任意",
        "price": "任意",
        "quantity": "1"
      }
    ]
  }
  ```

### 備考
- `"任意"` と指定されたフィールドは値の一致ではなく、存在のみを確認します
- 実際の商品IDや商品名は実装に依存するため、柔軟に確認
- `select_item`イベントも同時に発火します

---

## テストケース 4: カート追加 - Add to Cart

### 操作手順
1. 商品詳細ページで「カートに追加」ボタンを探す
2. 「カートに追加」ボタンをクリック

### 手動操作指示
> このステップでログインが必要な場合は手動でログインしてください。
> ログイン完了後に「続行」と入力してください。

### 確認事項
- **dataLayer確認**: `event: "add_to_cart"` が存在すること
- **GTMイベント**: `GA4 - Add to Cart` タグ（ID: 42）が発火すること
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
          "item_category": "任意",
          "item_brand": "任意",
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
        "item_category": "任意",
        "item_brand": "任意",
        "price": "任意",
        "quantity": "1"
      }
    ]
  }
  ```

---
## テストケース 6: カートに移動

### 操作手順
1. カートボタンをクリック

### 確認事項
- **dataLayer確認**: `event: "begin_checkout"` が存在すること
- **GTMイベント**: `GA4 - Begin Checkout` タグ（ID: 47）が発火すること
- **想定値**:
[実際の値を入れる]

--- 
## テストケース 7: チェックアウト開始 - Begin Checkout

### 操作手順
1. 「購入手続きへ進む」ボタンをクリック

### 確認事項
- **dataLayer確認**: `event: "begin_checkout"` が存在すること
- **GTMイベント**: `GA4 - Begin Checkout` タグ（ID: 47）が発火すること
- **想定値**:
  ```json
  {
    "event": "begin_checkout",
    "ecommerce": {
      "items": "任意",
      "value": "任意",
      "currency": "JPY"
    }
  }
  ```

---
## テストケース 8: 送付先入力
### 操作手順
1. チェックアウトフォームに必要情報を入力
   - お名前: 山田 太郎
   - 郵便番号: 1111111
   - 都道府県: 東京都
   - 市区町村: 港区
   - 住所1: 赤坂1-1-1
   - 電話番号: 0311111111
   - メールアドレス: example@example.com
2. 「注文を確認する」ボタンをクリック
3. 購入完了ページが表示されるまで待機

### 手動操作指示
> テスト環境の場合、ダミーの注文情報を入力してください。
> 本番環境での実行は避けてください。

### 確認事項
現在の記載はダミー。実際に発生したdataLayer、イベントに書き換える
- **dataLayer確認**: `event: "purchase"` が存在すること
- **GTMイベント**: `GA4 - Purchase` タグ（ID: 48）が発火すること
- **想定値**:
  ```json
  {
    "event": "purchase",
    "ecommerce": {
      "transaction_id": "任意",
      "value": "任意",
      "currency": "JPY",
      "items": [
        {
          "item_id": "任意",
          "item_name": "任意",
          "quantity": "任意"
        }
      ]
    }
  }
  ```
## テストケース9: 注文確定
### 操作手順
1. 「注文を確定する」をクリック
2. 購入完了ページが表示されるまで待機
3. 購入完了ページが表示され確認が完了したら「ショッピングを続ける」をクリック

### 確認事項
- **dataLayer確認**: `event: "purchase"` が存在すること
- **GTMイベント**: `GA4 - Purchase` タグ（ID: 48）が発火すること
- **dataLayer想定値**:
  ```json
  {
    "event": "purchase",
    "ecommerce": {
      "transaction_id": "任意",
      "value": "任意",
      "currency": "JPY",
      "items": [
        {
          "item_id": "任意",
          "item_name": "任意",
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
    "items": [
      {
        "item_id": "任意",
        "item_name": "任意",
        "quantity": "任意"
      }
    ]
  }
  ```


---
## テストケース 10: ログイン

### 操作手順
1. サイト内のログインをクリック
2. ログイン画面が表示されたら手動入力を待つ
3. 手動入力でメールアドレスとパスワードを入力してログインをクリックする

### 確認事項
※内容はダミー。実際の値を入れる
- **dataLayer確認**: `event: "search"` が存在すること
- **GTMイベント**: `GA4 - Search` タグ（ID: 46）が発火すること
- **想定値**:
  ```json
  {
    "event": "search",
    "search_term": "テスト商品"
  }
  ```

### 手動操作指示
> ユーザー情報を入力してログインをクリックしてくだしあ



---

