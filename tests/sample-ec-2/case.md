---
site_name: sample-bokeboke-ec-web
gtm_account_id: 6316666414                              # GTMアカウントID（数値） ※要確認
gtm_container_id_numeric: 232001216                     # GTMコンテナID（数値形式） ※要確認
gtm_container_id: GTM-WBT2XQDS
workspace_name: Default Workspace
# gtm_workspace_id: 15                                  # ワークスペースID（オプション: 直接開く場合にコメント解除）
start_url: https://sample-bokeboke-ec.evangelize.jp/
---

## テストケース 1: ページビューイベント確認

### 操作手順
1. トップページ（起動時URL）を開く
2. ページが完全に読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: `event: "gtm.js"` が存在すること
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
    "page_location": "https://sample-bokeboke-ec.evangelize.jp/?gtm_debug=任意",
    "page_path": "/",
    "estimated_id": "任意",
    "fixed_id": "任意"
  }
  ```

---

## テストケース 2: 商品カテゴリページ - Select Category

### 操作手順
1. 商品カテゴリページに移動: "カテゴリから探す"の"トップス"をクリック
2. ページが読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: `event: "select_category"` が存在すること
- **dataLayer想定値**:
  ```json
  {
    "event": "select_category",
    "category_id": "tops",
    "category_name": "tops",
    "source": "home_page",
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "page_view",
    "page_location": "https://sample-bokeboke-ec.evangelize.jp/category/tops",
    "page_path": "/category/tops",
    "screen_name": "Category - [category]",
    "screen_class": "CategoryScreen",
    "estimated_id": "任意",
    "fixed_id": "任意"
  }
  ```

---

## テストケース 3: 商品詳細ページ - View Item

### 操作手順
1. 商品詳細ページに移動: 「ベーシック コットン Tシャツ」をクリック
2. ページが読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: `event: "view_item"` が存在すること
- **dataLayer想定値**:
  ```json
  {
    "event": "view_item",
    "ecommerce": {
      "currency": "JPY",
      "value": 2980,
      "items": [
        {
          "item_id": "tops-001",
          "item_name": "ベーシック コットン Tシャツ",
          "item_category": "tops",
          "item_brand": "ほげほげ",
          "price": 2980,
          "quantity": 1
        }
      ]
    },
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "view_item",
    "currency": "JPY",
    "value": 2980,
    "items": [
      {
        "item_id": "tops-001",
        "item_name": "ベーシック コットン Tシャツ",
        "item_category": "tops",
        "item_brand": "ほげほげ",
        "price": 2980,
        "quantity": 1
      }
    ]
  }
  ```

---

## テストケース 4: カート追加 - Add to Cart

### 操作手順
1. 商品詳細ページで「カートに追加」ボタンを探す
2. 「カートに追加」ボタンをクリック

### 確認事項
- **dataLayer確認**: `event: "add_to_cart"` が存在すること
- **dataLayer想定値**:
  ```json
  {
    "event": "add_to_cart",
    "ecommerce": {
      "currency": "JPY",
      "value": "任意",
      "items": [
        {
          "item_id": "tops-001",
          "item_name": "ベーシック コットン Tシャツ",
          "item_category": "tops",
          "item_brand": "ほげほげ",
          "price": 2980,
          "quantity": "任意"
        }
      ]
    },
    "gtm.uniqueEventId": "任意"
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
        "item_id": "tops-001",
        "item_name": "ベーシック コットン Tシャツ",
        "item_category": "tops",
        "item_brand": "ほげほげ",
        "price": 2980,
        "quantity": "任意"
      }
    ]
  }
  ```

---

## テストケース 6: カートに移動

### 操作手順
1. カートボタンをクリック

### 確認事項
- **dataLayer確認**: `event: "view_cart"` が存在すること
- **dataLayer想定値**:
  ```json
  {
    "event": "view_cart",
    "ecommerce": {
      "currency": "JPY",
      "value": "任意",
      "items": [
        {
          "item_id": "tops-001",
          "item_name": "ベーシック コットン Tシャツ",
          "item_category": "tops",
          "item_brand": "ほげほげ",
          "quantity": "任意",
          "price": 2980
        }
      ]
    },
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "view_cart",
    "currency": "JPY",
    "value": "任意",
    "items": [
      {
        "item_id": "tops-001",
        "item_name": "ベーシック コットン Tシャツ",
        "item_category": "tops",
        "item_brand": "ほげほげ",
        "quantity": "任意",
        "price": 2980
      }
    ]
  }
  ```

---

## テストケース 7: チェックアウト開始 - Begin Checkout

### 操作手順
1. 「購入手続きへ進む」ボタンをクリック

### 確認事項
- **dataLayer確認**: `event: "begin_checkout"` が存在すること
- **dataLayer想定値**:
  ```json
  {
    "event": "begin_checkout",
    "ecommerce": {
      "currency": "JPY",
      "value": "任意",
      "items": [
        {
          "item_id": "tops-001",
          "item_name": "ベーシック コットン Tシャツ",
          "item_category": "tops",
          "item_brand": "ほげほげ",
          "price": 2980,
          "quantity": "任意"
        }
      ]
    },
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "begin_checkout",
    "currency": "JPY",
    "value": "任意",
    "items": [
      {
        "item_id": "tops-001",
        "item_name": "ベーシック コットン Tシャツ",
        "item_category": "tops",
        "item_brand": "ほげほげ",
        "price": 2980,
        "quantity": "任意"
      }
    ]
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
   - 電話番号: 03111111111
   - メールアドレス: example@example.com
2. 「注文を確認する」ボタンをクリック
3. 購入確認ページが表示されるまで待機

### 確認事項
- **dataLayer確認**: `event: "page_view"` が存在し、`screen_name: "Checkout - Confirm"` であること
- **dataLayer想定値**:
  ```json
  {
    "event": "page_view",
    "page_title": "Checkout - Confirm",
    "page_location": "任意",
    "page_path": "/checkout/address",
    "screen_name": "Checkout - Confirm",
    "screen_class": "CheckoutScreen",
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "page_view",
    "page_title": "Checkout - Confirm",
    "page_location": "任意",
    "page_path": "/checkout/address",
    "screen_name": "Checkout - Confirm",
    "screen_class": "CheckoutScreen"
  }
  ```

---

## テストケース 9: 注文確定

### 操作手順
1. 「注文を確定する」をクリック
2. 購入完了ページが表示されるまで待機
3. 購入完了ページが表示され確認が完了したら「ショッピングを続ける」をクリック

### 確認事項
- **dataLayer確認**: `event: "purchase"` が存在すること
- **dataLayer想定値**:
  ```json
  {
    "event": "purchase",
    "ecommerce": {
      "transaction_id": "任意",
      "currency": "JPY",
      "value": "任意",
      "items": [
        {
          "item_id": "tops-001",
          "item_name": "ベーシック コットン Tシャツ",
          "item_category": "tops",
          "item_brand": "ほげほげ",
          "price": 2980,
          "quantity": "任意"
        }
      ]
    },
    "gtm.uniqueEventId": "任意"
  }
  ```
- **dataLayer追加確認**: `event: "purchase_success"` が存在すること
- **purchase_success想定値**:
  ```json
  {
    "event": "purchase_success",
    "order_id": "任意",
    "items_count": "任意",
    "revenue": "任意",
    "currency": "JPY",
    "shipping_address": {
      "name": "山田 太郎",
      "zipCode": "111-1111",
      "prefecture": "東京都",
      "city": "港区",
      "address1": "赤坂1-1-1",
      "address2": "任意",
      "phone": "031-1111-1111",
      "email": "example@example.com"
    },
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "purchase",
    "transaction_id": "任意",
    "currency": "JPY",
    "value": "任意",
    "items": [
      {
        "item_id": "tops-001",
        "item_name": "ベーシック コットン Tシャツ",
        "item_category": "tops",
        "item_brand": "ほげほげ",
        "price": 2980,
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

### 手動操作指示
> ユーザー情報を入力してログインをクリックしてください

### 確認事項
- **手動確認**: ログイン後、dataLayerに`event: "login"`が存在すること
- **dataLayer想定値**:
  ```json
  {
    "event": "login",
    "method": "任意",
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "login",
    "method": "任意"
  }
  ```
