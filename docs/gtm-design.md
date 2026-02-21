# GTM 設計書 (抽出日時: 2026-01-23)

対象: Account `6316666414` / Container `GTM-WBT2XQDS` (`sample-bokeboke-ec-web`)  
基準ワークスペース: `20260121` (workspaceId: 23, desc: ITP対策モジュールリクエスト追加)  
その他ワークスペース: `Default Workspace` (21), `EC設定` (8) — 本書では 23 を基準に記載。

## 概要
- タグ 13 / トリガー 13 / 変数 22（workspace 23 時点、`docs/gtm-state.json` に基づく）
- 計測軸: GA4 (Measurement ID `G-53JNHDF3MW`) + Nexus UniID 収集 + ITP 対策モジュール
- 発火方式: dataLayer `_event` を見るカスタムイベントトリガー中心。SPA 遷移は historyChange で補足。
- 共通設定
  - `GoogleタグID` (定数) = `G-53JNHDF3MW`
  - `GA4共通構成変数`: `send_page_view=false`（自動PV送信なし）
  - `GA4共通イベント変数`: page_location / page_path / screen_name / screen_class と FP関連ID を event param & user property に付与

## タグ一覧 (workspace 23)
| ID | 名称 | 種別 | 主なパラメータ | 発火トリガー |
| --- | --- | --- | --- | --- |
| 3 | Google タグ G-53JNHDF3MW | googtag (GA4 config) | tagId=`{{GoogleタグID}}`, config=`{{GA4共通構成変数}}`, eventSettings=`{{GA4共通イベント変数}}` | 2147479573 (全ページ系ビルトイン) |
| 19 | GA4 PVイベント | GA4 Event | eventName=`page_view`, sendEcommerceData=false | 59 DOM Ready, 60 historyChange |
| 42 | GA4 - Add to Cart | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 35 EC - Add to Cart |
| 43 | GA4 - View Item | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 34 EC - View Item |
| 44 | GA4 - Remove from Cart | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 36 EC - Remove from Cart |
| 45 | GA4 - Select Item | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 37 EC - Select Item |
| 46 | GA4 - Search | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 38 EC - Search |
| 47 | GA4 - Begin Checkout | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 39 EC - Begin Checkout |
| 48 | GA4 - Purchase | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 40 EC - Purchase |
| 49 | GA4 - Add to Wishlist | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 41 EC - Add to Wishlist |
| 7 | bokebokegtm | GA4 Event | sendEcommerceData=true, eventName=`{{Event}}` | 6 event-purchase (custom) |
| 8 | Nexus UniID Collection | HTML | FP収集 + `collectfp_ready` push | 2147479572 (全ページ/DOM Ready 系ビルトイン) |
| 61 | ITP対策モジュールリクエスト | HTML | `/itp-refresh` に周期 POST | 60 historyChange, 2147479572 |

## トリガー定義 (workspace 23)
- EC系カスタムイベント（dataLayer `_event`）
  - 34 `EC - View Item`: `_event == "view_item"`
  - 35 `EC - Add to Cart`: `_event == "add_to_cart"`
  - 36 `EC - Remove from Cart`: `_event == "remove_from_cart"`
  - 37 `EC - Select Item`: `_event == "select_item"`
  - 38 `EC - Search`: `_event == "search"`
  - 39 `EC - Begin Checkout`: `_event == "begin_checkout"`
  - 40 `EC - Purchase`: `_event == "purchase"`
  - 41 `EC - Add to Wishlist`: `_event == "add_to_wishlist"`
  - 20 `EC - Page View`: `_event == "page_view"`
- その他
  - 14 `ce - collectfp_ready`: `_event == "collectfp_ready"`（UniID完了時）
  - 6 `event-purchase`: `_event == "purchase"`（bokebokegtm用）
  - 59 `DOM Ready`, 60 `historyChange` (SPA)
  - 2147479572/2147479573: ビルトイン全ページ系（UIで種別確認推奨）

## 主要変数 (抜粋)
- GA4設定
  - 57 `GoogleタグID` (c): `G-53JNHDF3MW`
  - 56 `GA4共通構成変数` (gtcs): send_page_view=false
  - 55 `GA4共通イベント変数` (gtes):
    - Event Params: page_location=`{{Page URL}}`, page_path=`{{Page Path}}`, screen_name=`{{screen_name}}`, screen_class=`{{screen_class}}`, estimated_id=`{{fp_estimated_id}}`, fixed_id=`{{fp_fixed_id}}`, user_id=`{{fp_user_id}}`
    - User Properties: estimated_id / fixed_id / user_id
- ECデータ (dataLayer v2)
  - `ecommerce.items`, `ecommerce.value`, `ecommerce.currency`, `ecommerce.transaction_id`, `ecommerce.search_term`, `ecommerce.results_count`, `ecommerce.item_list_name`
- Fingerprint / ユーザーID
  - Cookie: `_nsestimateid` (23), `_nsfixedid` (24), `_nsfpid` (27), `_ga` (25)
  - JS: `fp_user_id` (26), `user_id` (22)
  - Page情報: `Page Title` (21)
- その他: 4 `ecommerce` (gtes空定義) など

## データフロー
1. Nexus UniID Collection (tag 8) が初回ロード時に FP 情報を送信し、`collectfp_ready` を dataLayer へ push。Cookie に FP ID を保存。
2. GA4 Config (tag 3) が全ページで設定をロード（自動PV無効）。以降のイベント送信は個別タグで制御。
3. PVタグ (19) が DOM Ready と SPA の historyChange で `page_view` を送信。
4. EC系イベントは dataLayer に `_event` + `ecommerce` を push する実装前提。対応するカスタムイベントトリガーが GA4 Event タグを発火。
5. ITP対策 (tag 61) が `/itp-refresh` へ周期 POST し、Cookie 維持を狙う。

## 確認ポイント / TODO
- ビルトイントリガーID 2147479572 / 2147479573 の種別を UI で確認し、必要ならラベル付きトリガーに置換。
- Nexus UniID の CNAME (`uniid.<hostname>`) 設定と本番/検証エンドポイントを確認。
- ITP対策 `/itp-refresh` の本番URL設定を再確認。
- `bokebokegtm` (id 7) と GA4 Purchase (id 48) の重複/役割を整理。

## 編集と反映手順
- 現状スナップショット: `docs/gtm-state.json`（`npm run gtm:pull`で更新）
- 設計書: `docs/gtm-design.md`（本書。人間向けに自由編集可）
- 反映: `docs/gtm-state.json` を編集 → `npm run gtm:push` で同一ワークスペースへアップサート（削除は行わない）→ 公開は別途 `gtm.publishWorkspace` または UI で実施。
