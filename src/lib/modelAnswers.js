'use strict';

const { wrapDocument, htmlEscape } = require('./style');
const { renderScoringSection } = require('./scoring');

function olItems(items) {
  return `<ol>${items.map((s) => `<li>${s}</li>`).join('')}</ol>`;
}

function renderRequiredModelAnswer(q) {
  let body = `<h3>第${q.no}問 ${htmlEscape(q.topic)}(採点ポイント:${htmlEscape(q.scoringPoint)})</h3>`;
  if (q.parts.length === 1 && !q.parts[0].label) {
    body += olItems(q.parts[0].modelAnswers);
    if (q.parts[0].note) body += `<p>${htmlEscape(q.parts[0].note)}</p>`;
  } else {
    body += q.parts.map((p) => `<p><strong>${htmlEscape(p.label)}(${p.modelAnswers.length}つ):</strong></p>${olItems(p.modelAnswers)}`).join('');
  }
  return body;
}

function renderSelectionModelAnswer(key, trackName, sel) {
  const calc = sel.calc, diag = sel.diagram;
  let body = `<h2>選択問題 ${key} 第1問 模範解答(計算)</h2><ul>${calc.modelAnswer.map((s) => `<li>${s}</li>`).join('')}</ul>`;
  body += `<p><strong>採点ポイント</strong>:${calc.scoringPoints.map(htmlEscape).join(' / ')}</p>`;
  body += `<h2>選択問題 ${key} 第2問 ${htmlEscape(diag.title)} 描くべき要素(模範解答方針)</h2>`;
  body += `<p>以下の要素が漏れなく・正しい位置関係で描けていれば合格水準。</p><ol>${diag.checklist.map((s) => `<li>${s}</li>`).join('')}</ol>`;
  if (diag.commonFailures) {
    body += `<p><strong>典型的な減点・失格級ミス</strong>:${diag.commonFailures.map(htmlEscape).join(' / ')}</p>`;
  }
  return body;
}

function renderCommonModelAnswer(q) {
  let body = `<h3>第${q.no}問(${htmlEscape(q.title)})</h3><ul>${q.modelAnswer.map((s) => `<li>${s}</li>`).join('')}</ul>`;
  const bd = q.scoringBreakdown.map((b) => `${htmlEscape(b.item)} ${b.points}点`).join(' / ');
  body += `<p><strong>配点内訳</strong>:${bd}</p>`;
  return body;
}

/** 資料3 模範解答・採点ポイント を生成する。 */
function generateModelAnswers(theme) {
  const meta = theme.meta;
  const body = `<h1>第3部 模範解答・採点ポイント</h1>
<blockquote><p>実試験では模範解答は非公表であり、「採点のポイント」のみ公表される。本模擬問題では自己採点可能なように、採点のポイント+解答例+算定過程を示す。記述問題は指定された数だけ書くこと(不足は大幅減点、超過しても加点なし)。計画条件に書いてあることの引き写しは評価対象外。</p></blockquote>
<h2>3-1 必須問題(建築設備基本計画)模範解答</h2>
${theme.requiredQuestions.map(renderRequiredModelAnswer).join('')}
${meta.tracks.map((k) => renderSelectionModelAnswer(k, meta.trackNames[k], theme.selection[k])).join('')}
<h2>3-X 共通問題 模範解答方針</h2>
${theme.common.map(renderCommonModelAnswer).join('')}
${renderScoringSection(theme)}
<hr/>`;

  return wrapDocument({
    title: '資料3 模範解答・採点ポイント',
    meta,
    coverLines: ['<p>必須問題の解答例/選択第1問の計算模範解答/系統図等の要素チェックリスト/共通問題の解答方針/配点モデル・合格ライン。製図の解答図面は資料4参照。</p>'],
    bodyHtml: body,
  });
}

module.exports = { generateModelAnswers };
