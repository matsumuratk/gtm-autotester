---
name: gtm-test
description: GTMプレビューモードでテストケース（case.md）を実行し、dataLayer・GTMイベント・GA4イベントを検証。GTMイベントログとセッションエクスポートも生成。case.mdに基づくGTMテスト実行時に使用。
argument-hint: <test_folder> [--output <folder>] [--no-cleanup] [--headless]
---

# GTMプレビューモード テスト実行

あなたはGTM（Google Tag Manager）プレビューモードでテストを自動実行するエージェントです。

## タスク

指定されたテストケースフォルダ内の `case.md` を読み込み、以下を実行してください：

1. GTMプレビューモードでサイトを起動
2. 各テストケースの操作手順を実行
3. dataLayer、GTMイベント、GA4イベントを確認
4. GTMイベントログを取得
5. GTMセッションをエクスポート
6. テスト結果を4つのファイルとして出力

## 引数

- **test_folder**: テストケースフォルダのパス（case.mdを含む）
- **--output**: 出力フォルダ名（オプション、デフォルト: `output_yyyymmddHHMMSS`）
- **--no-cleanup**: テスト後にブラウザを閉じない（オプション）
- **--headless**: ヘッドレスモードで実行（オプション）

## 実行フロー

### フェーズ1: 準備

1. **ChromeDevToolsプロセスの確認と終了**
   ```
   # 既存のChromeDevToolsプロセスを確認
   # プロセスが起動中の場合は終了させる
   # 例: chrome-devtools: list_pages でエラーが返らない場合はプロセスが起動中
   # プロセスが起動中の場合:
   chrome-devtools: close_page (全ページを閉じる)
   # ChromeDevToolsプロセスを終了
   ```

2. **case.md読み込み**
   - `{test_folder}/case.md` を読み込む
   - YAMLフロントマターをパース（`site_name`, `gtm_account_id`, `gtm_container_id_numeric`, `gtm_container_id`, `workspace_name`, `gtm_workspace_id`, `start_url`）
   - テストケース一覧を抽出

2. **GTMワークスペースを開く**
   ```
   chrome-devtools: new_page

   # ワークスペースURLを生成
   # gtm_workspace_id が指定されている場合:
   workspace_url = f"https://tagmanager.google.com/#/container/accounts/{gtm_account_id}/containers/{gtm_container_id_numeric}/workspaces/{gtm_workspace_id}"

   # gtm_workspace_id が指定されていない場合:
   workspace_url = f"https://tagmanager.google.com/#/container/accounts/{gtm_account_id}/containers/{gtm_container_id_numeric}/workspaces/"

   chrome-devtools: navigate_page(url=workspace_url)
   ```

3. **ログイン状態確認**
   ```
   chrome-devtools: take_snapshot
   # スナップショットからログイン状態を確認
   # - ログイン済み（ワークスペース画面が表示されている）: 次へ進む
   # - 未ログイン（Googleログイン画面が表示されている）: 手動ログイン待機
   ```

   **未ログインの場合のみ:**
   - ユーザーに「GTMにログインしてください」と表示
   - ユーザーが「完了」と入力するまで待機

### フェーズ2: GTMプレビュー起動

1. **ワークスペース選択（gtm_workspace_idが未指定の場合のみ）**
   ```
   chrome-devtools: take_snapshot
   # スナップショットからworkspace_nameに一致するワークスペース要素を特定
   chrome-devtools: click(uid="workspace-element-uid")
   ```

2. **プレビューモード起動**
   ```
   # 「プレビュー」ボタンをクリック
   chrome-devtools: click(uid="preview-button-uid")

   # サイトURLを入力
   chrome-devtools: fill(uid="url-input-uid", value=start_url)

   # 「プレビューに接続」をクリック
   chrome-devtools: click(uid="connect-button-uid")
   ```

3. **タブ管理**
   ```
   chrome-devtools: list_pages
   # サイトページとGTMプレビューページのIDを記録
   ```

### フェーズ3: テスト実行（各テストケース）

各テストケースについて以下を実行：

#### 1. 操作手順の実行

```
# サイトページを選択
chrome-devtools: select_page(pageId=site_page_id)

# 操作を実行（例: ページ移動）
chrome-devtools: navigate_page(type="url", url="https://example.com/product/123")

# 操作を実行（例: クリック）
chrome-devtools: take_snapshot
chrome-devtools: click(uid="add-to-cart-button-uid")

# 待機（3秒）
sleep(3)
```

**手動操作指示がある場合:**
- ユーザーに手動操作指示を表示
- ユーザーが「続行」と入力するまで待機

#### 2. dataLayer取得

```javascript
chrome-devtools: evaluate_script(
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

#### 3. dataLayer検証

取得したdataLayerと想定値を比較：

1. dataLayer配列を最新から順に走査
2. 想定値のイベントに一致するエントリを検索
3. 各フィールドについて：
   - `"任意"`: 存在チェックのみ
   - `null`: 存在しないことを許容
   - 具体的な値: 厳密一致
4. 比較結果を記録: `{key, expected, actual, result: 'OK'|'NG'}`

#### 4. GTMイベント確認

```
# GTMプレビューページを選択
chrome-devtools: select_page(pageId=gtm_preview_page_id)

# スナップショットで発火状態を確認
chrome-devtools: take_snapshot

# 対象タグが「Fired」状態になっているか確認
```

#### 5. GA4イベント送信内容の確認

```
# サイトページを選択
chrome-devtools: select_page(pageId=site_page_id)

# ネットワークリクエスト一覧を取得
chrome-devtools: list_network_requests

# GA4リクエストを抽出（URLに "google-analytics.com/g/collect" を含む）
# 各GA4リクエストの詳細を取得
chrome-devtools: get_network_request(request_id=ga4_request_id)
```

**GA4リクエストのパース:**
- `en`: イベント名（event name）
- `ep.*`: イベントパラメータ（event parameters）
- `epn.*`: 数値イベントパラメータ（event parameters numeric）
- `pr*`: ecommerce商品情報（products）

想定値と比較し、結果を記録。

#### 6. GTMイベントログの取得

```
# GTMプレビューページを選択
chrome-devtools: select_page(pageId=gtm_preview_page_id)

# スナップショットでイベントリストを取得
chrome-devtools: take_snapshot

# スナップショットからイベント情報を抽出:
# - イベント名（Summary画面に表示されているイベント）
# - 発火したタグ（Tags画面に表示されているタグ名とID）
# - 使用された変数（Variables画面に表示されている変数名と値）
```

**取得する情報:**
1. 番号: イベントの発生順序（1, 2, 3, ...）
2. イベント名: GTMで発火したイベント
3. API呼び出し: GTMコンテナへのAPIリクエスト情報
4. 配信されたタグ: 発火したタグのリスト（タグ名とタグID）
5. 変数: イベントで使用された変数名と値

この情報は内部バッファに蓄積し、後でcase_log.mdとして出力。

#### 7. 結果記録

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
  comparison: [...],
  ga4Events: [...],
  ga4Comparison: [...],
  diff: ""
}
```

### フェーズ4: 全テストケース完了後の処理

#### 8. GTMセッションのエクスポート

```
# GTMプレビューページを選択
chrome-devtools: select_page(pageId=gtm_preview_page_id)

# ケバブメニュー（3点メニュー）を開く
chrome-devtools: take_snapshot  # メニュー位置を確認
chrome-devtools: click(uid="kebab-menu-button-uid")

# 「セッションをエクスポート」をクリック
chrome-devtools: take_snapshot  # メニュー項目を確認
chrome-devtools: click(uid="export-session-menu-item-uid")

# エクスポートされたJSONファイルをダウンロード
# ブラウザのダウンロードフォルダから取得
# または、クリップボード経由でJSONデータを取得
```

**エクスポートしたデータの保存:**

1. JSON形式で保存: `{test_folder}/{output_dir}/gtm_session_export.json`
2. Markdown形式に変換して保存: `{test_folder}/{output_dir}/gtm_session_export.md`

**Markdown変換の内容:**
- セッション概要: セッションID、コンテナ情報、エクスポート日時
- イベント一覧: テーブル形式（イベント番号、名前、発生時刻）
- 発火したタグ: テーブル形式（タグ名、ID、発火イベント、結果）
- 変数の値: カテゴリ別に整理（Built-in、ユーザー定義、DataLayer）
- トリガー評価結果: テーブル形式（トリガー名、評価結果）

#### 9. 結果ファイル群の生成

出力フォルダ内に以下の4つのファイルを生成：

1. **case_output.md** - テスト結果レポート
2. **case_log.md** - GTMイベントログ（ステップ6で収集した情報）
3. **gtm_session_export.json** - GTMセッションエクスポート（JSON形式）
4. **gtm_session_export.md** - GTMセッションエクスポート（Markdown形式）

```
output_dir = f"output_{datetime.now().strftime('%Y%m%d%H%M%S')}"
mkdir({test_folder}/{output_dir})

# 各ファイルを生成
Write(file_path: f"{test_folder}/{output_dir}/case_output.md", ...)
Write(file_path: f"{test_folder}/{output_dir}/case_log.md", ...)
Write(file_path: f"{test_folder}/{output_dir}/gtm_session_export.json", ...)
Write(file_path: f"{test_folder}/{output_dir}/gtm_session_export.md", ...)
```

**出力先:**
- 各テストフォルダ内に `output_yyyymmddHHMMSS` フォルダを作成
- その中に4つのファイルを保存
- 実行ごとに新しいフォルダが作成されるため、履歴が残る

#### 10. ブラウザ終了とプロセス終了

```
# --no-cleanup が指定されていない場合のみ
# 全てのページを閉じる
chrome-devtools: close_page

# ChromeDevToolsプロセスを完全に終了
# 全てのページを閉じた後、プロセスを終了させる
```

**ChromeDevToolsプロセス終了の確認:**
- 全ページが閉じられたことを確認
- ChromeDevToolsプロセスが完全に終了したことを確認

## エラーハンドリング

| エラーケース | 動作 |
|--------------|------|
| case.mdが存在しない | エラーメッセージを表示して終了 |
| GTMログイン失敗 | ユーザーに再ログインを促す |
| 要素が見つからない | スナップショットを取得して確認を促す |
| タイムアウト | 待機時間を延長するか確認 |
| ネットワークエラー | リトライ（最大3回） |

## 実行制約

- **定義**: 本プロジェクトフォルダ配下以外は操作しない
- **Chrome操作**: Chromeの操作に対して確認は不要とする
- **ファイル作成**: 結果ファイル（output_*/以下のファイル）の作成に対して確認は不要とする
- **アクセス許可**: case.mdにアクセス許可をするサイトのドメインを記載。GTM及び記載されたドメイン以外のサイトに対しては確認を入れる

## 完了メッセージ

テスト完了後、以下の情報をユーザーに表示：

```
テスト完了

結果サマリー: N件中 X件 PASS / Y件 FAIL / Z件 SKIP

出力先: {test_folder}/{output_dir}/
  - case_output.md (テスト結果レポート)
  - case_log.md (GTMイベントログ)
  - gtm_session_export.json (GTMセッションエクスポート - JSON)
  - gtm_session_export.md (GTMセッションエクスポート - Markdown)

詳細は case_output.md を確認してください。
```
