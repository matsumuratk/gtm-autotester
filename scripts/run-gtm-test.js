#!/usr/bin/env node

/**
 * GTMプレビューテスト実行スクリプト
 *
 * 使用方法:
 *   node scripts/run-gtm-test.js <test-folder-name>
 *
 * 例:
 *   node scripts/run-gtm-test.js sample-test
 */

const fs = require('fs');
const path = require('path');

// テストフォルダ名をコマンドライン引数から取得
const testFolderName = process.argv[2];

if (!testFolderName) {
  console.error('エラー: テストフォルダ名を指定してください');
  console.error('使用方法: node scripts/run-gtm-test.js <test-folder-name>');
  process.exit(1);
}

// パスの設定
const projectRoot = path.resolve(__dirname, '..');
const testsRoot = path.join(projectRoot, 'tests');
const testFolder = path.join(testsRoot, testFolderName);
const caseMdPath = path.join(testFolder, 'case.md');

// テストフォルダの存在確認
if (!fs.existsSync(testFolder)) {
  console.error(`エラー: テストフォルダが見つかりません: ${testFolder}`);
  process.exit(1);
}

// case.mdの存在確認
if (!fs.existsSync(caseMdPath)) {
  console.error(`エラー: case.mdが見つかりません: ${caseMdPath}`);
  process.exit(1);
}

// 実行日時のタイムスタンプを生成
function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

// 出力フォルダを作成
const timestamp = getTimestamp();
const outputFolder = path.join(testFolder, `output_${timestamp}`);
fs.mkdirSync(outputFolder, { recursive: true });

console.log('='.repeat(60));
console.log('GTMプレビューテスト実行');
console.log('='.repeat(60));
console.log(`テストフォルダ: ${testFolderName}`);
console.log(`case.mdパス: ${caseMdPath}`);
console.log(`出力フォルダ: ${outputFolder}`);
console.log('='.repeat(60));
console.log('');

// case.mdを読み込む
const caseMdContent = fs.readFileSync(caseMdPath, 'utf-8');

// YAMLフロントマターとMarkdownをパース
function parseCaseMd(content) {
  const frontmatterRegex = /^---\n([\s\S]+?)\n---\n([\s\S]+)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    throw new Error('case.mdのフォーマットが不正です。YAMLフロントマターが見つかりません。');
  }

  const yamlContent = match[1];
  const markdownContent = match[2];

  // 簡易的なYAMLパーサー（key: value形式のみ対応）
  const metadata = {};
  yamlContent.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.substring(0, colonIndex).trim();
      const value = line.substring(colonIndex + 1).trim();
      metadata[key] = value;
    }
  });

  return { metadata, markdownContent };
}

try {
  const { metadata, markdownContent } = parseCaseMd(caseMdContent);

  console.log('メタ情報:');
  console.log(`  サイト名: ${metadata.site_name}`);
  console.log(`  GTMコンテナID: ${metadata.gtm_container_id}`);
  console.log(`  ワークスペース名: ${metadata.workspace_name}`);
  console.log(`  起動URL: ${metadata.start_url}`);
  console.log('');

  console.log('テストケース:');
  console.log(markdownContent.substring(0, 200) + '...');
  console.log('');

  console.log('注意: このスクリプトは環境構築のためのサンプルです。');
  console.log('実際のテスト実行は、Claude Codeに以下のように指示してください:');
  console.log('');
  console.log('  「tests/' + testFolderName + '/case.mdに従ってGTMプレビューテストを実行してください」');
  console.log('');

  // 結果ファイルのパスを記録
  const resultPath = path.join(outputFolder, 'case_output.md');
  console.log(`結果出力先: ${resultPath}`);

  // サンプルの結果ファイルを作成
  const sampleOutput = `# GTMプレビューテスト結果

## テスト情報
- 実行日時: ${new Date().toISOString()}
- テストフォルダ: ${testFolderName}
- サイト名: ${metadata.site_name}
- GTMコンテナID: ${metadata.gtm_container_id}
- ワークスペース名: ${metadata.workspace_name}
- 起動URL: ${metadata.start_url}

## 実行ステータス
テスト準備完了

## 次のステップ
Claude Codeを使用してテストを実行してください。
`;

  fs.writeFileSync(resultPath, sampleOutput, 'utf-8');
  console.log('');
  console.log('✓ 出力フォルダとサンプル結果ファイルを作成しました');

} catch (error) {
  console.error('エラー:', error.message);
  process.exit(1);
}
