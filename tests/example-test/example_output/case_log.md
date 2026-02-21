# GTMイベントログ: sample-bokeboke-ec-web

**実行日時**: 2026-02-21 22:52:00
**コンテナ**: GTM-WBT2XQDS
**ワークスペース**: Default Workspace
**テストURL**: https://sample-bokeboke-ec.evangelize.jp/

---

## イベント一覧

| # | イベント名 | タイトル | API呼び出し |
|---|---|---|---|
| 1 | `gtm.init_consent` | 同意の初期化 | `dataLayer.push({event: "gtm.init_consent", ...})` |
| 2 | `gtm.init` | 初期化 | `dataLayer.push({event: "gtm.init", ...})` |
| 3 | `gtm.js` | コンテナの読み込み | `dataLayer.push({event: "gtm.js", ...})` |
| 4 | `gtm.load` | ウィンドウの読み込み | `dataLayer.push({event: "gtm.load", ...})` |
| 5 | `gtm.dom` | DOM Ready | `dataLayer.push({event: "gtm.dom", ...})` |
| 6 | `collectfp_ready` | collectfp_ready | `dataLayer.push({event: "collectfp_ready", ...})` |
| 7 | (メッセージ) | ecommerce リセット | `dataLayer.push({ecommerce: null})` |
| 8 | `select_item` | select_item | `dataLayer.push({event: "select_item", ...})` |
| 9 | (メッセージ) | ecommerce リセット | `dataLayer.push({ecommerce: null})` |
| 10 | `view_item` | view_item | `dataLayer.push({event: "view_item", ...})` |
| 11 | `page_view` | 履歴の変更 | `dataLayer.push({event: "page_view", ...})` |
| 12 | `gtm.historyChange` | 履歴 | `dataLayer.push({event: "gtm.historyChange", ...})` |
| 13 | `collectfp_ready` | collectfp_ready | `dataLayer.push({event: "collectfp_ready", ...})` |
| 14 | (メッセージ) | ecommerce リセット | `dataLayer.push({ecommerce: null})` |
| 15 | `add_to_cart` | add_to_cart | `dataLayer.push({event: "add_to_cart", ...})` |

---

## イベント詳細

### イベント #1: 同意の初期化 (gtm.init_consent)

**配信されたタグ:**
| タグ名 | タイプ | 結果 |
|---|---|---|
| Nexus UniID Collection | カスタム HTML | 成功 |
| ITP対策モジュールリクエスト | カスタム HTML | 成功 |

---

### イベント #2: 初期化 (gtm.init)

**配信されたタグ:**
| タグ名 | タイプ | 結果 |
|---|---|---|
| Google タグ G-53JNHDF3MW | Google タグ | 成功 |

---

### イベント #3: コンテナの読み込み (gtm.js)

**API呼び出し:** `dataLayer.push({event: "gtm.js", gtm.start: 1771681572952, gtm.uniqueEventId: 3})`

**配信されたタグ:** なし

---

### イベント #4: ウィンドウの読み込み (gtm.load)

**配信されたタグ:** なし

---

### イベント #5: DOM Ready (gtm.dom)

**配信されたタグ:**
| タグ名 | タイプ | 結果 |
|---|---|---|
| GA4 PVイベント | Google アナリティクス: GA4 イベント | 成功 |

**GA4送信:** `event_name=page_view, page_path=/, estimated_id=10d2895a-..., fixed_id=d80f53b1-...`

---

### イベント #6: collectfp_ready

**API呼び出し:** `dataLayer.push({event: "collectfp_ready", estimated_id: "10d2895a-48f5-4227-9498-d2f690351523", fixed_id: "d80f53b1-fefd-4914-8834-33f6a2bf159b", gtm.uniqueEventId: 36})`

**配信されたタグ:** なし

---

### イベント #7: メッセージ (ecommerce リセット)

**API呼び出し:** `dataLayer.push({ecommerce: null})`

**配信されたタグ:** なし

---

### イベント #8: select_item

**API呼び出し:**
```json
dataLayer.push({
  "event": "select_item",
  "ecommerce": {
    "item_list_name": "home_page",
    "items": [{"item_id": "tops-001", "item_name": "ベーシック コットン Tシャツ", "item_category": "tops", "item_brand": "ほげほげ", "price": 2980}]
  },
  "gtm.uniqueEventId": 42
})
```

**配信されたタグ:**
| タグ名 | タイプ | 結果 |
|---|---|---|
| GA4 - Select Item | Google アナリティクス: GA4 イベント | 成功 |

**GA4送信:** `event_name=select_item, item_list_name=home_page, item_id=tops-001, price=2980`

---

### イベント #9: メッセージ (ecommerce リセット)

**API呼び出し:** `dataLayer.push({ecommerce: null})`

**配信されたタグ:** なし

---

### イベント #10: view_item

**API呼び出し:**
```json
dataLayer.push({
  "event": "view_item",
  "ecommerce": {
    "currency": "JPY",
    "value": 2980,
    "items": [{"item_id": "tops-001", "item_name": "ベーシック コットン Tシャツ", "item_category": "tops", "item_brand": "ほげほげ", "price": 2980, "quantity": 1}]
  },
  "gtm.uniqueEventId": 48
})
```

**配信されたタグ:**
| タグ名 | タイプ | 結果 |
|---|---|---|
| GA4 - View Item | Google アナリティクス: GA4 イベント | 成功 |

**GA4送信:** `event_name=view_item, currency=JPY, value=2980, item_id=tops-001, quantity=1`

---

### イベント #11: 履歴の変更 (page_view)

**API呼び出し:** `dataLayer.push({event: "page_view", page_title: "Product Detail", page_path: "/", screen_name: "Product Detail", screen_class: "ProductScreen"})`

**配信されたタグ:** なし

---

### イベント #12: 履歴 (gtm.historyChange)

**API呼び出し:** `dataLayer.push({event: "gtm.historyChange", gtm.oldUrl: "https://.../?gtm_debug=...", gtm.newUrl: "https://.../product/tops-001"})`

**配信されたタグ:**
| タグ名 | タイプ | 結果 |
|---|---|---|
| GA4 PVイベント | Google アナリティクス: GA4 イベント | 成功 |
| Nexus UniID Collection | カスタム HTML | 成功 |

---

### イベント #13: collectfp_ready

**配信されたタグ:** なし

---

### イベント #14: メッセージ (ecommerce リセット)

**API呼び出し:** `dataLayer.push({ecommerce: null})`

**配信されたタグ:** なし

---

### イベント #15: add_to_cart

**API呼び出し:**
```json
dataLayer.push({
  "event": "add_to_cart",
  "ecommerce": {
    "currency": "JPY",
    "value": 2980,
    "items": [{"item_id": "tops-001", "item_name": "ベーシック コットン Tシャツ", "item_category": "tops", "item_brand": "ほげほげ", "price": 2980, "quantity": 1}]
  },
  "gtm.uniqueEventId": 77
})
```

**配信されたタグ:**
| タグ名 | タイプ | 結果 |
|---|---|---|
| GA4 - Add to Cart | Google アナリティクス: GA4 イベント | 成功 |

**GA4送信:** `event_name=add_to_cart, currency=JPY, value=2980, item_id=tops-001, quantity=1`

---

## 配信されたタグ（セッション全体）

| タグ名 | タイプ | 発火したイベント |
|---|---|---|
| Google タグ G-53JNHDF3MW | Google タグ | #2 初期化 |
| GA4 PVイベント | GA4 イベント | #5 DOM Ready, #12 履歴 |
| Nexus UniID Collection | カスタム HTML | #1 同意の初期化, #12 履歴 |
| ITP対策モジュールリクエスト | カスタム HTML | #1 同意の初期化 |
| GA4 - Select Item | GA4 イベント | #8 select_item |
| GA4 - View Item | GA4 イベント | #10 view_item |
| GA4 - Add to Cart | GA4 イベント | #15 add_to_cart |
