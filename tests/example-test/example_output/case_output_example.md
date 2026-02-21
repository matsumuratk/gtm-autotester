---
noteId: "8e283d500f7811f1b3bba77609eccd16"
tags: []

---

# GTMプレビューテスト結果: sample-bokeboke-ec-web

**実行日時**: 2026-02-21 22:52:00
**コンテナ**: GTM-WBT2XQDS
**ワークスペース**: Default Workspace
**テストURL**: https://sample-bokeboke-ec.evangelize.jp/

---

## 結果サマリー

| テストケース | 結果 |
|---|---|
| テストケース1: ページビューイベント確認 | ✅ PASS |
| テストケース3: 商品詳細ページ - View Item | ✅ PASS |
| テストケース4: カート追加 - Add to Cart | ✅ PASS |

**3件中 3件 PASS / 0件 FAIL / 0件 SKIP**

---

## テストケース 1: ページビューイベント確認

**結果: ✅ PASS**

### 操作ログ
- トップページ（https://sample-bokeboke-ec.evangelize.jp/）を開く
- ページが完全に読み込まれるまで待機（3秒）

### dataLayer検証

| フィールド | 想定値 | 実測値 | 結果 |
|---|---|---|---|
| `gtm.start` | 任意（存在確認） | `1771681572952` | ✅ OK |
| `event` | `"gtm.js"` | `"gtm.js"` | ✅ OK |
| `gtm.uniqueEventId` | 任意（存在確認） | `3` | ✅ OK |

**取得dataLayer（全件）:**
```json
[
  {"gtm.start": 1771681572952, "event": "gtm.js", "gtm.uniqueEventId": 3},
  {"event": "gtm.load", "gtm.uniqueEventId": 24},
  {"event": "gtm.dom", "gtm.uniqueEventId": 30},
  {"event": "collectfp_ready", "estimated_id": "10d2895a-48f5-4227-9498-d2f690351523", "fixed_id": "d80f53b1-fefd-4914-8834-33f6a2bf159b", "gtm.uniqueEventId": 36}
]
```

### GTMイベント確認

| タグ名 | 発火状態 | 結果 |
|---|---|---|
| GA4 PVイベント | DOM Ready (イベント#5) で発火 | ✅ PASS |

### GA4イベント確認

| フィールド | 想定値 | 実測値 | 結果 |
|---|---|---|---|
| `event_name` | `"page_view"` | `"page_view"` | ✅ OK |
| `page_location` | 任意（存在確認） | `https://sample-bokeboke-ec.evangelize.jp/?gtm_debug=...` | ✅ OK |
| `page_path` | `"/"` | `"/"` | ✅ OK |
| `estimated_id` | 任意（存在確認） | `"10d2895a-48f5-4227-9498-d2f690351523"` | ✅ OK |
| `fixed_id` | 任意（存在確認） | `"d80f53b1-fefd-4914-8834-33f6a2bf159b"` | ✅ OK |

---

## テストケース 3: 商品詳細ページ - View Item

**結果: ✅ PASS**

### 操作ログ
- 「ベーシック コットン Tシャツ」をクリック
- 商品詳細ページ（/product/tops-001）に遷移
- ページが読み込まれるまで待機（3秒）

### dataLayer検証（select_item）

| フィールド | 想定値 | 実測値 | 結果 |
|---|---|---|---|
| `event` | `"select_item"` | `"select_item"` | ✅ OK |
| `ecommerce.item_list_name` | `"home_page"` | `"home_page"` | ✅ OK |
| `ecommerce.items[0].item_id` | `"tops-001"` | `"tops-001"` | ✅ OK |
| `ecommerce.items[0].item_name` | `"ベーシック コットン Tシャツ"` | `"ベーシック コットン Tシャツ"` | ✅ OK |
| `ecommerce.items[0].item_category` | `"tops"` | `"tops"` | ✅ OK |
| `ecommerce.items[0].item_brand` | `"ほげほげ"` | `"ほげほげ"` | ✅ OK |
| `ecommerce.items[0].price` | `2980` | `2980` | ✅ OK |
| `gtm.uniqueEventId` | 任意（存在確認） | `42` | ✅ OK |

### dataLayer検証（view_item）

| フィールド | 想定値 | 実測値 | 結果 |
|---|---|---|---|
| `event` | `"view_item"` | `"view_item"` | ✅ OK |
| `ecommerce.currency` | `"JPY"` | `"JPY"` | ✅ OK |
| `ecommerce.value` | `2980` | `2980` | ✅ OK |
| `ecommerce.items[0].item_id` | `"tops-001"` | `"tops-001"` | ✅ OK |
| `ecommerce.items[0].item_name` | `"ベーシック コットン Tシャツ"` | `"ベーシック コットン Tシャツ"` | ✅ OK |
| `ecommerce.items[0].item_category` | `"tops"` | `"tops"` | ✅ OK |
| `ecommerce.items[0].item_brand` | `"ほげほげ"` | `"ほげほげ"` | ✅ OK |
| `ecommerce.items[0].price` | `2980` | `2980` | ✅ OK |
| `ecommerce.items[0].quantity` | `1` | `1` | ✅ OK |
| `gtm.uniqueEventId` | 任意（存在確認） | `48` | ✅ OK |

### GTMイベント確認

| タグ名 | 発火状態 | 結果 |
|---|---|---|
| GA4 - Select Item | select_item (イベント#8) で発火 | ✅ PASS |
| GA4 - View Item | view_item (イベント#10) で発火 | ✅ PASS |

### GA4イベント確認（select_item）

| フィールド | 想定値 | 実測値 | 結果 |
|---|---|---|---|
| `event_name` | `"select_item"` | `"select_item"` | ✅ OK |
| `item_list_name` | `"home_page"` | `"home_page"` | ✅ OK |
| `items[0].item_id` | `"tops-001"` | `"tops-001"` | ✅ OK |
| `items[0].item_name` | `"ベーシック コットン Tシャツ"` | `"ベーシック コットン Tシャツ"` | ✅ OK |
| `items[0].item_category` | `"tops"` | `"tops"` | ✅ OK |
| `items[0].item_brand` | `"ほげほげ"` | `"ほげほげ"` | ✅ OK |
| `items[0].price` | `2980` | `2980` | ✅ OK |
| `estimated_id` | 任意（存在確認） | `"10d2895a-48f5-4227-9498-d2f690351523"` | ✅ OK |
| `fixed_id` | 任意（存在確認） | `"d80f53b1-fefd-4914-8834-33f6a2bf159b"` | ✅ OK |

### GA4イベント確認（view_item）

| フィールド | 想定値 | 実測値 | 結果 |
|---|---|---|---|
| `event_name` | `"view_item"` | `"view_item"` | ✅ OK |
| `currency` | `"JPY"` | `"JPY"` | ✅ OK |
| `value` | `2980` | `2980` | ✅ OK |
| `items[0].item_id` | `"tops-001"` | `"tops-001"` | ✅ OK |
| `items[0].item_name` | `"ベーシック コットン Tシャツ"` | `"ベーシック コットン Tシャツ"` | ✅ OK |
| `items[0].item_category` | `"tops"` | `"tops"` | ✅ OK |
| `items[0].item_brand` | `"ほげほげ"` | `"ほげほげ"` | ✅ OK |
| `items[0].price` | `2980` | `2980` | ✅ OK |
| `items[0].quantity` | `1` | `1` | ✅ OK |
| `estimated_id` | 任意（存在確認） | `"10d2895a-48f5-4227-9498-d2f690351523"` | ✅ OK |
| `fixed_id` | 任意（存在確認） | `"d80f53b1-fefd-4914-8834-33f6a2bf159b"` | ✅ OK |

---

## テストケース 4: カート追加 - Add to Cart

**結果: ✅ PASS**

### 操作ログ
- 商品詳細ページで「カートに追加」ボタンをクリック

### dataLayer検証

| フィールド | 想定値 | 実測値 | 結果 |
|---|---|---|---|
| `event` | `"add_to_cart"` | `"add_to_cart"` | ✅ OK |
| `ecommerce.currency` | `"JPY"` | `"JPY"` | ✅ OK |
| `ecommerce.value` | `2980` | `2980` | ✅ OK |
| `ecommerce.items[0].item_id` | `"tops-001"` | `"tops-001"` | ✅ OK |
| `ecommerce.items[0].item_name` | `"ベーシック コットン Tシャツ"` | `"ベーシック コットン Tシャツ"` | ✅ OK |
| `ecommerce.items[0].item_category` | `"tops"` | `"tops"` | ✅ OK |
| `ecommerce.items[0].item_brand` | `"ほげほげ"` | `"ほげほげ"` | ✅ OK |
| `ecommerce.items[0].price` | `2980` | `2980` | ✅ OK |
| `ecommerce.items[0].quantity` | `1` | `1` | ✅ OK |
| `gtm.uniqueEventId` | 任意（存在確認） | `77` | ✅ OK |

### GTMイベント確認

| タグ名 | 発火状態 | 結果 |
|---|---|---|
| GA4 - Add to Cart | add_to_cart (イベント#15) で発火 | ✅ PASS |

### GA4イベント確認

| フィールド | 想定値 | 実測値 | 結果 |
|---|---|---|---|
| `event_name` | `"add_to_cart"` | `"add_to_cart"` | ✅ OK |
| `currency` | `"JPY"` | `"JPY"` | ✅ OK |
| `value` | `2980` | `2980` | ✅ OK |
| `items[0].item_id` | `"tops-001"` | `"tops-001"` | ✅ OK |
| `items[0].item_name` | `"ベーシック コットン Tシャツ"` | `"ベーシック コットン Tシャツ"` | ✅ OK |
| `items[0].item_category` | `"tops"` | `"tops"` | ✅ OK |
| `items[0].item_brand` | `"ほげほげ"` | `"ほげほげ"` | ✅ OK |
| `items[0].price` | `2980` | `2980` | ✅ OK |
| `items[0].quantity` | `1` | `1` | ✅ OK |
| `estimated_id` | 任意（存在確認） | `"10d2895a-48f5-4227-9498-d2f690351523"` | ✅ OK |
| `fixed_id` | 任意（存在確認） | `"d80f53b1-fefd-4914-8834-33f6a2bf159b"` | ✅ OK |
