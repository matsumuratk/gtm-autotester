# GTM Testing & Management Project

Google Tag Manager（GTM）の設定管理とプレビューモードでの自動テストを行うプロジェクトです。

##
[!['動画での動作紹介']]('https://www.youtube.com/watch?v=zdsugdV7Ytg')


## 主な機能

1. **GTMプレビューモード自動テスト**
   - dataLayer、GTMイベント、GA4イベント送信内容の自動確認
   - テストケースに基づいた自動操作と検証
   - テスト結果のレポート自動生成

2. **case.md自動生成ツール**
   - 現在のサイト状態を「正」としてテストケースを自動生成
   - 操作手順のみを記載すれば、実測値を自動取得

---

# 1. GTMプレビューモード自動テスト

## クイックスタート

### テストケースの実行（Skill使用）

このプロジェクトには専用のSkillが組み込まれています。

```bash
# テスト実行
/gtm-test tests/sample-ec-1

# case.md自動生成
/gtm-make-case tests/sample-ec-2
```

**または従来の方法:**

1. テストフォルダに移動（または新規作成）
   ```bash
   cd tests/sample-test
   ```

2. Claude Codeに指示
   ```
   case.mdに従ってGTMプレビューテストを実行してください
   ```

3. 結果確認
   - `output_yyyymmddHHMMSS/` フォルダ内に以下が生成されます：
     - `case_output.md` - テスト結果レポート
     - `case_log.md` - GTMイベントログ
     - `gtm_session_export.json` - GTMセッションエクスポート（JSON）
     - `gtm_session_export.md` - GTMセッションエクスポート（Markdown）

### テストケースの自動生成（make_case.md）

操作手順のみを記載した `make_case.md` から、完全な `case.md` を自動生成できます。

**Skillを使用:**

```bash
/gtm-make-case tests/my-test
```

**または従来の方法:**

1. テンプレートをコピー
   ```bash
   cp tests/make_case.example.md tests/my-test/make_case.md
   ```

2. make_case.mdを編集
   - サイトとGTMの基本情報を記載
   - 操作手順のみを記載（想定値は不要）

3. Claude Codeに指示
   ```
   make_case.mdの内容でcase.mdを作成して
   ```

4. 自動生成
   - 実際にサイトを操作し、dataLayer、GTMイベント、GA4イベントを取得
   - 取得した実測値を「想定値」として設定した case.md を生成

詳細は [CLAUDE.md](CLAUDE.md) を参照してください。

---

# ドキュメント構造

## プロジェクト全体
- **[CLAUDE.md](CLAUDE.md)** - Claude Code向けの詳細な指示書
  - テスト実行の流れ
  - case.mdとmake_case.mdの仕様
  - GA4イベント確認の詳細
  - トラブルシューティング

## Skill（プロジェクト固有）
- **[.claude/skills/gtm-test/](/.claude/skills/gtm-test/)** - テスト実行Skill
  - [README.md](/.claude/skills/gtm-test/README.md) - Skillドキュメント
  - [skill.json](/.claude/skills/gtm-test/skill.json) - Skill定義
  - [prompt.md](/.claude/skills/gtm-test/prompt.md) - 実行プロンプト
  - [templates/](/.claude/skills/gtm-test/templates/) - テンプレート

- **[.claude/skills/gtm-make-case/](/.claude/skills/gtm-make-case/)** - case.md生成Skill
  - [README.md](/.claude/skills/gtm-make-case/README.md) - Skillドキュメント
  - [skill.json](/.claude/skills/gtm-make-case/skill.json) - Skill定義
  - [prompt.md](/.claude/skills/gtm-make-case/prompt.md) - 生成プロンプト
  - [templates/](/.claude/skills/gtm-make-case/templates/) - テンプレート

## テスト関連
- **[docs/gtm-skill-design.md](docs/gtm-skill-design.md)** - Skill設計書
  - Skill構成と仕様
  - 実行フロー詳細
  - 移行計画

- **[docs/gtm-preview-test-spec.md](docs/gtm-preview-test-spec.md)** - テストツールの技術仕様
  - case.mdフォーマット仕様
  - 実行フロー詳細
  - dataLayer/GA4検証ロジック
  - case_output.md出力形式

- **[tests/make_case.example.md](tests/make_case.example.md)** - make_case.mdのテンプレート
  - 使用方法の詳細
  - 記述例
  - 自動生成の説明

- **[tests/sample-ec-1/case.md](tests/sample-ec-1/case.md)** - サンプルテストケース
  - 実際のテストケース例
  - dataLayerとGA4想定値の記述例

## GTM設計関連
- **[docs/gtm-design.md](docs/gtm-design.md)** - GTM設計書（参照用）
  - サイト固有のGTMイベント定義
  - ecommerceスキーマ
  - タグ/トリガー一覧

---

# プロジェクト構成

```
gtm-project/
├── .claude/
│   └── skills/                    # プロジェクト固有のSkill
│       ├── gtm-test/              # テスト実行Skill
│       └── gtm-make-case/         # case.md生成Skill
├── tests/                         # テストケースフォルダ
│   ├── sample-ec-1/               # サンプルテストケース1
│   │   ├── case.md
│   │   └── output_yyyymmddHHMMSS/ # 実行結果（自動生成）
│   ├── sample-ec-2/               # サンプルテストケース2
│   └── make_case.example.md       # テンプレート
├── docs/                          # ドキュメント
│   ├── gtm-skill-design.md        # Skill設計書
│   ├── gtm-preview-test-spec.md   # テスト仕様書
│   └── gtm-design.md              # GTM設計書
├── CLAUDE.md                      # プロジェクト指示書
└── readme.md                      # 本ドキュメント
```

---

# 更新履歴

- 2026-02-21: プロジェクト固有のSkill実装（`/gtm-test`, `/gtm-make-case`）
- 2026-02-21: GTMイベントログ（case_log.md）出力機能を追加
- 2026-02-21: GTMセッションエクスポート機能を追加（gtm_session_export.json、gtm_session_export.md）
- 2026-02-21: GTMプレビューモード自動テストツール実装完了
- 2026-02-21: GA4イベント送信内容の確認機能を追加
- 2026-02-21: make_case.mdによるcase.md自動生成機能の仕様を追加
