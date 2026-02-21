---
site_name: sample-bokeboke-ec-web
gtm_url: https://tagmanager.google.com/#/container/accounts/6316666414/containers/232001216/workspaces/
gtm_account_id: 6316666414
gtm_container_id_numeric: 232001216
gtm_container_id: GTM-WBT2XQDS
workspace_name: Default Workspace
start_url: https://sample-bokeboke-ec.evangelize.jp/
---

# GTMプレビューテスト: sample-bokeboke-ec-web

## テストケース 1: ページビューイベント確認

### 操作手順
1. トップページ（起動時URL）を開く
2. ページが完全に読み込まれるまで待機（3秒）

### 確認事項
- **dataLayer確認**: `event: "gtm.js"` が存在すること
- **GTMイベント**: `GA4 PVイベント` タグが発火すること
- **dataLayer想定値**:
  ```json
  {
    "gtm.start": "任意",
    "event": "gtm.js",
    "gtm.uniqueEventId": "任意"
  }
  ```
- **GA4イベント想定値**:
  ```json
  {
    "event_name": "page_view",
    "page_location": "任意",
    "page_path": "/",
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
- **dataLayer確認**: `event: "select_item"` と `event: "view_item"` が存在すること
- **GTMイベント**: `GA4 - Select Item` タグと `GA4 - View Item` タグが発火すること
- **dataLayer想定値（select_item）**:
  ```json
  {
    "event": "select_item",
    "ecommerce": {
      "item_list_name": "home_page",
      "items": [
        {
          "item_id": "tops-001",
          "item_name": "ベーシック コットン Tシャツ",
          "item_category": "tops",
          "item_brand": "ほげほげ",
          "price": 2980
        }
      ]
    },
    "gtm.uniqueEventId": "任意"
  }
  ```
- **dataLayer想定値（view_item）**:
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
- **GA4イベント想定値（select_item）**:
  ```json
  {
    "event_name": "select_item",
    "item_list_name": "home_page",
    "items": [
      {
        "item_id": "tops-001",
        "item_name": "ベーシック コットン Tシャツ",
        "item_category": "tops",
        "item_brand": "ほげほげ",
        "price": 2980
      }
    ],
    "estimated_id": "任意",
    "fixed_id": "任意"
  }
  ```
- **GA4イベント想定値（view_item）**:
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
    ],
    "estimated_id": "任意",
    "fixed_id": "任意"
  }
  ```

---

## テストケース 4: カート追加 - Add to Cart

### 操作手順
1. 商品詳細ページで「カートに追加」ボタンを探す
2. 「カートに追加」ボタンをクリック

### 確認事項
- **dataLayer確認**: `event: "add_to_cart"` が存在すること
- **GTMイベント**: `GA4 - Add to Cart` タグが発火すること
- **dataLayer想定値**:
  ```json
  {
    "event": "add_to_cart",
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
    "event_name": "add_to_cart",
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
    ],
    "estimated_id": "任意",
    "fixed_id": "任意"
  }
  ```
