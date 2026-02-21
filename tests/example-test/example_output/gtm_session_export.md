# GTMセッションエクスポート: sample-bokeboke-ec-web

## セッション概要

| 項目 | 値 |
|---|---|
| ドメイン | evangelize.jp |
| コンテナID | GTM-WBT2XQDS |
| GA4測定ID | G-53JNHDF3MW |
| エクスポート日時 | 2026-02-21 22:52:26 |
| バージョン | 2 |
| エラー数 | 0 |

---

## イベント一覧

| # | イベント名 | タイトル | 発火タグ数 |
|---|---|---|---|
| 1 | `gtm.init_consent` | 同意の初期化 | 2 |
| 2 | `gtm.init` | 初期化 | 1 |
| 3 | `gtm.js` | コンテナの読み込み | 0 |
| 4 | `gtm.load` | ウィンドウの読み込み | 0 |
| 5 | `gtm.dom` | DOM Ready | 1 |
| 6 | `collectfp_ready` | collectfp_ready | 0 |
| 7 | (メッセージ) | ecommerce リセット | 0 |
| 8 | `select_item` | select_item | 1 |
| 9 | (メッセージ) | ecommerce リセット | 0 |
| 10 | `view_item` | view_item | 1 |
| 11 | `page_view` | 履歴の変更 | 0 |
| 12 | `gtm.historyChange` | 履歴 | 2 |
| 13 | `collectfp_ready` | collectfp_ready | 0 |
| 14 | (メッセージ) | ecommerce リセット | 0 |
| 15 | `add_to_cart` | add_to_cart | 1 |

---

## 発火したタグ（セッション全体）

| タグ名 | タイプ | 発火したイベント |
|---|---|---|
| Nexus UniID Collection | カスタム HTML | #1 同意の初期化, #12 履歴 |
| ITP対策モジュールリクエスト | カスタム HTML | #1 同意の初期化 |
| Google タグ G-53JNHDF3MW | Google タグ | #2 初期化 |
| GA4 PVイベント | Google アナリティクス: GA4 イベント | #5 DOM Ready, #12 履歴 |
| GA4 - Select Item | Google アナリティクス: GA4 イベント | #8 select_item |
| GA4 - View Item | Google アナリティクス: GA4 イベント | #10 view_item |
| GA4 - Add to Cart | Google アナリティクス: GA4 イベント | #15 add_to_cart |

---

## GA4イベント送信（G-53JNHDF3MW）

| イベント # | event_name | 主要パラメータ |
|---|---|---|
| #5 DOM Ready | `page_view` | page_path=/, estimated_id=10d2895a-..., fixed_id=d80f53b1-... |
| #8 select_item | `select_item` | item_list_name=home_page, item_id=tops-001, price=2980 |
| #10 view_item | `view_item` | currency=JPY, value=2980, item_id=tops-001, quantity=1 |
| #12 履歴 | `page_view` | page_path=/product/tops-001, screen_name=Product Detail |
| #15 add_to_cart | `add_to_cart` | currency=JPY, value=2980, item_id=tops-001, quantity=1 |

---

## 変数の値（主要）

### 共通設定変数（GA4共通構成変数）
| 変数名 | 値 |
|---|---|
| `page_location` | `https://sample-bokeboke-ec.evangelize.jp/?gtm_debug=1771681572468` |
| `page_path` | `/` |
| `estimated_id` | `10d2895a-48f5-4227-9498-d2f690351523` |
| `fixed_id` | `d80f53b1-fefd-4914-8834-33f6a2bf159b` |

### 同意状態
| 同意タイプ | 状態 |
|---|---|
| `ad_storage` | granted |
| `analytics_storage` | granted |
| `ad_user_data` | granted |
| `ad_personalization` | granted |

---

## トリガー評価結果

| トリガー名 | 発火イベント | 結果 |
|---|---|---|
| event-add_to_cart | add_to_cart (#15) | ✅ 発火 |
| event-select_item | select_item (#8) | ✅ 発火 |
| event-view_item | view_item (#10) | ✅ 発火 |
| collectfp_ready | collectfp_ready (#6, #13) | ✅ 発火 (GA4 PVイベント) |
| DOM Ready | gtm.dom (#5) | ✅ 発火 |
| Initialization - All Pages | gtm.init (#2) | ✅ 発火 |
| 同意の初期化 | gtm.init_consent (#1) | ✅ 発火 |
