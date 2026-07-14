'use strict';

const { rect, text, line, svgDocument } = require('./svg');
const { wrapDocument } = require('./style');

// レイアウト定数(全テーマ共通。ここを変えれば全答案用紙のレイアウトが一斉に変わる)
const PAGE_W = 1620;
const LEFT_X = 20, LEFT_W = 430;
const HEADER_H = 40;
const COL_TOP = 70;
const LABEL_BAR_H = 34;
const LINE_H = 17;
const PART_LABEL_H = 14;
const BOX_TOP_PAD = 20;
const BOX_BOTTOM_PAD = 6;
const RIGHT_X = 470, RIGHT_W = PAGE_W - RIGHT_X - 40;

/** 1問あたりの答案欄の高さを、設問構造(parts)だけから機械的に計算する。 */
function questionBoxHeight(q) {
  let h = BOX_TOP_PAD;
  for (const p of q.parts) {
    if (p.label) h += PART_LABEL_H;
    h += p.askCount * LINE_H;
  }
  return h + BOX_BOTTOM_PAD;
}

/** 必須問題11問ぶんの答案欄(左列)を積み上げて描画する。 */
function renderRequiredColumn(questions) {
  let y = COL_TOP;
  let svg = rect(LEFT_X, y, LEFT_W, LABEL_BAR_H, 'fr') + text(LEFT_X + 8, y + 22, 'b', '建築設備基本計画(必須)');
  y += LABEL_BAR_H;
  for (const q of questions) {
    const h = questionBoxHeight(q);
    svg += rect(LEFT_X, y, LEFT_W, h, 'fr');
    svg += text(LEFT_X + 6, y + 14, 'b', `第${q.no}問`);
    svg += text(LEFT_X + 76, y + 13, 'xs', q.topic);
    let ly = y + BOX_TOP_PAD;
    for (const p of q.parts) {
      if (p.label) {
        svg += text(LEFT_X + 14, ly + 8, 'xs', p.label.length > 26 ? p.label.slice(0, 26) + '…' : p.label);
        ly += PART_LABEL_H;
      }
      for (let i = 0; i < p.askCount; i++) {
        ly += LINE_H;
        svg += line(LEFT_X + 14, ly, LEFT_X + LEFT_W - 12, ly, 'rule');
      }
    }
    y += h;
  }
  return { svg, bottomY: y };
}

/** 選択A/B/C 第1問:算定結果・算定根拠の記入欄(項目行はテーマデータから機械生成)。 */
function renderCalcTable(rows, startY, title) {
  let svg = text(RIGHT_X, startY, 'b', title);
  let y = startY + 8;
  svg += rect(RIGHT_X, y, RIGHT_W, 24, 'eq');
  svg += text(RIGHT_X + 8, y + 16, 'sm', '項 目');
  svg += text(RIGHT_X + RIGHT_W * 0.42, y + 16, 'sm', '算定結果');
  svg += text(RIGHT_X + RIGHT_W * 0.58, y + 16, 'sm', '算 定 根 拠');
  y += 24;
  const labelW = RIGHT_W * 0.4, resultW = RIGHT_W * 0.16, basisW = RIGHT_W * 0.44;
  const rowH = 48;
  for (const r of rows) {
    svg += rect(RIGHT_X, y, labelW, rowH, 'fr');
    svg += rect(RIGHT_X + labelW, y, resultW, rowH, 'fr');
    svg += rect(RIGHT_X + labelW + resultW, y, basisW, rowH, 'fr');
    svg += text(RIGHT_X + 6, y + 14, 'xs', r.label.length > 30 ? r.label.slice(0, 30) + '…' : r.label);
    svg += text(RIGHT_X + labelW + resultW - 6, y + rowH - 6, 'sm', r.unit, { anchor: 'end' });
    y += rowH;
  }
  return { svg, bottomY: y };
}

/** 選択A/B/C 第2問:系統図/単線結線図の作図欄(帯ゾーンはテーマデータから機械生成)。 */
function renderDiagramFrame(startY, title, zones, height) {
  let svg = text(RIGHT_X, startY, 'b', title);
  const y0 = startY + 8;
  svg += rect(RIGHT_X, y0, RIGHT_W, height, 'fr2');
  if (zones && zones.length > 0) {
    const bandH = height / zones.length;
    zones.forEach((z, i) => {
      const by = y0 + i * bandH;
      if (i > 0) svg += line(RIGHT_X, by, RIGHT_X + RIGHT_W, by, 'ln');
      svg += text(RIGHT_X + 8, by + 18, 'b', z);
    });
  }
  return { svg, bottomY: y0 + height };
}

/** 答案用紙1〜3(選択A/B/C、それぞれ 必須問題欄+計算欄+作図欄)を1テーマぶん生成する。 */
function renderTrackSheet(theme, trackKey, sheetNo) {
  const meta = theme.meta;
  const sel = theme.selection[trackKey];
  const req = renderRequiredColumn(theme.requiredQuestions);
  const calc = renderCalcTable(sel.calc.rows, COL_TOP + 16, `第1問 ${sel.calc.title}`);
  const diagramHeight = 620;
  const diag = renderDiagramFrame(calc.bottomY + 40, `第2問 ${sel.diagram.title}`, sel.diagram.zones, diagramHeight);

  const pageH = Math.max(req.bottomY, diag.bottomY) + 30;
  let inner = '';
  inner += rect(20, 16, PAGE_W - 40, HEADER_H, 'fr2');
  inner += text(30, 42, 'bb', `${meta.examLabel} 答案用紙${sheetNo}(「${trackKey}:${meta.trackNames[trackKey]}」選択者用)`);
  inner += rect(1190, 22, 180, 28, 'fr') + text(1198, 40, 'sm', '受験番号');
  inner += rect(1380, 22, 200, 28, 'fr') + text(1388, 40, 'sm', '氏 名');
  inner += req.svg;
  inner += calc.svg;
  inner += diag.svg;

  const svg = svgDocument(PAGE_W, pageH, inner);
  return `<div class="page"><figure>${svg}<figcaption>答案用紙${sheetNo} 「${trackKey}:${meta.trackNames[trackKey]}」選択者用(必須問題欄+算定欄+作図欄)</figcaption></figure></div>`;
}

/** 答案用紙4(共通・全選択者用):共通第3〜5問の作図欄+算定欄。 */
function renderCommonSheet(theme, sheetNo) {
  const meta = theme.meta;
  let y = 90;
  let inner = '';
  inner += rect(20, 16, PAGE_W - 40, HEADER_H, 'fr2');
  inner += text(30, 42, 'bb', `${meta.examLabel} 答案用紙${sheetNo}(共通・建築設備基本設計製図 全選択者用)`);
  inner += rect(1190, 22, 180, 28, 'fr') + text(1198, 40, 'sm', '受験番号');
  inner += rect(1380, 22, 200, 28, 'fr') + text(1388, 40, 'sm', '氏 名');

  for (const q of theme.common) {
    inner += text(40, y, 'b', `第${q.no}問 ${q.title}(縮尺 ${q.scale})`);
    const frameH = q.no === 5 ? 260 : 300;
    inner += rect(40, y + 14, PAGE_W - 120, frameH, 'fr2');
    inner += text(48, y + 32, 'xs', '白図(基本設計図に基づく下敷き)は資料2/テーマ図面より転記して使用。作図はこの枠内に記入。');
    y += frameH + 70;
  }
  inner += text(40, y, 'xs', '第3問〜第5問の解答は本用紙に記入すること。図示記号は問題冊子・凡例表の指定に従うこと。');
  y += 30;

  const svg = svgDocument(PAGE_W, y + 20, inner);
  return `<div class="page"><figure>${svg}<figcaption>答案用紙${sheetNo} 共通・全選択者用(第3〜5問 作図欄+算定欄)</figcaption></figure></div>`;
}

function generateAnswerSheets(theme) {
  const meta = theme.meta;
  const sheets = meta.tracks.map((k, i) => renderTrackSheet(theme, k, i + 1)).join('');
  const commonSheet = renderCommonSheet(theme, meta.tracks.length + 1);
  const body = sheets + commonSheet;

  return wrapDocument({
    title: '資料5 答案用紙(記入用白紙)',
    meta,
    coverLines: [
      `<p>答案用紙1〜${meta.tracks.length}(選択区分別)/答案用紙${meta.tracks.length + 1}(共通・全選択者用)。実試験同様、選択区分に応じて答案用紙1〜${meta.tracks.length}のいずれか1枚+答案用紙${meta.tracks.length + 1}を使用する。A3以上に拡大印刷推奨。</p>`,
    ],
    bodyHtml: body,
  });
}

module.exports = { generateAnswerSheets, questionBoxHeight };
