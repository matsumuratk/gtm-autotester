# GTM Make Case Skill

現在のサイトの状態を「正」として、`case.md`を自動生成するSkillです。

## 概要

このSkillは、`make_case.md`（操作手順のみ記載）から、完全な`case.md`（想定値を含む）を自動生成します。

実際にサイトを操作し、dataLayer、GTMイベント、GA4イベントの実測値を取得して、それを「想定値」として設定します。

## 使用方法

### 基本的な使い方

```bash
/gtm-make-case tests/sample-ec-2
```

### オプション付き

```bash
# カスタムファイル名で生成
/gtm-make-case tests/sample-ec-2 --output case_generated.md

# 生成後にブラウザを閉じない（デバッグ用）
/gtm-make-case tests/sample-ec-2 --no-cleanup
```

## 引数

| 引数 | 必須 | 説明 | デフォルト値 |
|------|------|------|--------------|
| `test_folder` | ✅ | テストケースフォルダのパス（make_case.mdを含む） | - |
| `--output` | ❌ | 生成するcase.mdのファイル名 | `case.md` |
| `--no-cleanup` | ❌ | 生成後にブラウザを閉じない | false |

## 前提条件

1. **Chrome DevTools MCP**: 利用可能であること
2. **make_case.md**: `{test_folder}/make_case.md` が存在すること
3. **GTMアクセス権**: 指定されたGTMアカウント・コンテナへのアクセス権があること

## 出力ファイル

### case.md（自動生成）

`{test_folder}/case.md`（または `--output` で指定したファイル名）

**含まれる情報:**
- YAMLフロントマター（make_case.mdから継承）
- 各テストケース
  - 操作手順（make_case.mdから継承）
  - 手動操作指示（make_case.mdから継承）
  - 確認事項（自動生成）
    - dataLayer想定値
    - GTMイベント発火情報
    - GA4イベント想定値

## make_case.md の書き方

### 基本構造

```markdown
---
site_name: your-site-name
gtm_account_id: 6316666414
gtm_container_id_numeric: 232001216
gtm_container_id: GTM-XXXXXXX
workspace_name: Default Workspace
start_url: https://example.com/
---

## テストケース 1: ページビュー

### 操作手順
1. トップページを開く
2. 待機（3秒）
```

**重要:**
- 「確認事項」セクションは不要（自動生成されます）
- 操作手順のみを記述してください

詳細は `templates/make_case.example.md` を参照してください。

## 実測値の自動変換ルール

取得した実測値は、以下のルールで自動的に変換されます：

| 条件 | 変換ルール |
|------|------------|
| トランザクションID | `"任意"` に変換 |
| タイムスタンプ（10桁以上の数値） | `"任意"` に変換 |
| UUID形式 | `"任意"` に変換 |
| `item_id`, `product_id`, `sku` | `"任意"` に変換 |
| `transaction_id`, `order_id` | `"任意"` に変換 |
| 固定値（通貨、数量、イベント名等） | そのまま記録 |

## 利用シーン

### 1. 初回テストケース作成時
サイトの現在の実装を基準としたテストケースを素早く作成

### 2. GTM設定変更後の検証
設定変更後の新しい状態を「正」としてテストケースを更新

### 3. リグレッションテスト
定期的に現在の状態を取得し、意図しない変更がないか確認

## ワークフロー例

### 1. make_case.mdを作成

```markdown
---
site_name: my-shop
gtm_account_id: 6316666414
gtm_container_id_numeric: 232001216
gtm_container_id: GTM-XXXXXXX
workspace_name: Default Workspace
start_url: https://my-shop.example.com/
---

## テストケース 1: 商品詳細ページ

### 操作手順
1. 商品「Tシャツ」をクリック
2. 待機（3秒）
```

### 2. case.mdを自動生成

```bash
/gtm-make-case tests/my-test
```

### 3. 生成されたcase.mdを確認

```markdown
---
site_name: my-shop
...
---

## テストケース 1: 商品詳細ページ

### 操作手順
1. 商品「Tシャツ」をクリック
2. 待機（3秒）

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
    "items": "任意"
  }
  ```
```

### 4. テストを実行

```bash
/gtm-test tests/my-test
```

## 注意事項

1. **テスト環境での実行**: 購入処理などを含む場合、テスト環境で実行してください
2. **個人情報**: テスト用のダミーデータを使用してください
3. **データのクリーニング**: 生成されたcase.mdは、必要に応じて手動で調整してください

## トラブルシューティング

### 要素が見つからない
- 操作手順の記述を具体的にする
- 要素のテキストやラベルを正確に記載

### dataLayerが空
- 待機時間を増やす（3秒→5秒）
- サイトのコンソールでdataLayerを手動確認

### 想定値が正しく生成されない
- 実測値を手動で確認
- 必要に応じてcase.mdを手動で調整

## 関連ドキュメント

- [gtm-skill-design.md](https://github.com/your-repo/docs/gtm-skill-design.md) - Skill設計書
- [gtm-preview-test-spec.md](https://github.com/your-repo/docs/gtm-preview-test-spec.md) - テスト仕様書

## バージョン履歴

- **v1.0.0** (2026-02-21)
  - 初版リリース
  - make_case.mdから完全なcase.mdを自動生成
  - 実測値の自動変換機能
