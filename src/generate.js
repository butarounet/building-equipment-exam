#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const { validateTheme } = require('./lib/validate');
const { generateBooklet } = require('./lib/booklet');
const { generateAnswerSheets } = require('./lib/answerSheet');
const { generateModelAnswers } = require('./lib/modelAnswers');

const ROOT = path.resolve(__dirname, '..');
const THEMES_DIR = path.join(ROOT, 'data', 'themes');

function listThemes() {
  return fs.readdirSync(THEMES_DIR)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .map((f) => f.replace(/\.json$/, ''));
}

function loadTheme(name) {
  const file = path.join(THEMES_DIR, `${name}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`テーマが見つかりません: ${file}\n利用可能なテーマ: ${listThemes().join(', ')}`);
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function main() {
  const arg = process.argv[2];

  if (!arg || arg === '--list') {
    console.log('利用可能なテーマ:');
    for (const t of listThemes()) console.log(`  - ${t}`);
    console.log('\n使い方: node src/generate.js <テーマ名>');
    return;
  }

  const theme = loadTheme(arg);
  const errors = validateTheme(theme);
  if (errors.length > 0) {
    console.error(`テーマ "${arg}" の検証に失敗しました:`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const outDir = path.join(ROOT, 'output', arg);
  fs.mkdirSync(outDir, { recursive: true });

  const outputs = {
    '01_問題冊子.html': generateBooklet(theme),
    '03_模範解答.html': generateModelAnswers(theme),
    '05_答案用紙.html': generateAnswerSheets(theme),
  };
  for (const [name, html] of Object.entries(outputs)) {
    fs.writeFileSync(path.join(outDir, name), html, 'utf8');
  }

  // 資料2・資料4は建築的な創作物のため、テーマ author が用意した静的アセットをそのまま束ねる
  // (パッケージング=コピーのみ。中身の生成方法は docs/AUTHORING_PROMPT.md を参照)。
  const assetCopies = [
    [theme.assets.floorplans, '02_平面図セット.html'],
    [theme.assets.modelDrawings, '04_製図模範解答図面.html'],
  ];
  for (const [src, destName] of assetCopies) {
    const srcPath = path.join(ROOT, src);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(outDir, destName));
    } else {
      console.warn(`警告: アセットが見つかりません(未作成): ${srcPath}`);
    }
  }

  console.log(`テーマ "${arg}" を生成しました → ${path.relative(ROOT, outDir)}/`);
  for (const f of fs.readdirSync(outDir).sort()) console.log(`  - ${f}`);
}

main();
