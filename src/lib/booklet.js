'use strict';

const { wrapDocument, htmlEscape } = require('./style');
const { renderRequiredStatement } = require('./japanese');

function list(items) {
  return `<p>${items.map(htmlEscape).join('<br/>')}</p>`;
}

function renderOverview(overview) {
  const rows = overview.map((o) => `${o.no}) ${htmlEscape(o.label)}:${htmlEscape(o.value)}`);
  return `<h3>1.建築物等概要</h3><p>${rows.join('<br/>')}</p>`;
}

function renderTable(t) {
  const head = `<tr>${t.headers.map((h) => `<th>${htmlEscape(h)}</th>`).join('')}</tr>`;
  const body = t.rows.map((r) => `<tr>${r.map((c) => `<td>${htmlEscape(c)}</td>`).join('')}</tr>`).join('');
  return `<table><thead>${head}</thead><tbody>${body}</tbody></table>`;
}

function renderEquipmentConditions(sections) {
  return sections.map((s) => {
    let html = `<h4>${sections.indexOf(s) + 1}) ${htmlEscape(s.title)}</h4><p>${s.items.map(htmlEscape).join('<br/>')}</p>`;
    if (s.table) html += renderTable(s.table);
    if (s.note) html += `<p>${htmlEscape(s.note)}</p>`;
    if (s.tail) html += `<p>${s.tail.map(htmlEscape).join('<br/>')}</p>`;
    return html;
  }).join('');
}

function renderRequiredQuestions(qs) {
  const body = qs.map((q) => `<p><strong>第${q.no}問</strong> ${renderRequiredStatement(q)}</p>`).join('');
  return `<h2>必須問題 建築設備基本計画(全${qs.length}問)</h2>` +
    `<p>[記入上の注意]「Ⅱ.計画条件」に記載している事項については、解答として答案用紙に記入しても、評価の対象外となります。</p>` +
    body;
}

function renderSelectionTrack(key, trackName, sel) {
  const calc = sel.calc, diag = sel.diagram;
  return `<h2>選択問題 ${key}:建築設備基本設計製図(${htmlEscape(trackName)})</h2>` +
    `<p><strong>第1問</strong> ${htmlEscape(calc.prompt)}</p>` +
    `<p>条件<br/>${calc.conditions.map(htmlEscape).join('<br/>')}</p>` +
    `<p><strong>第2問</strong> ${htmlEscape(diag.prompt)}</p>` +
    `<p>条件<br/>${diag.conditions.map(htmlEscape).join('<br/>')}</p>`;
}

function renderCommon(common) {
  const body = common.map((q) =>
    `<p><strong>第${q.no}問</strong> ${htmlEscape(q.prompt)}<br/>条件:${q.conditions.map(htmlEscape).join('、')}</p>`
  ).join('');
  return `<h2>共通問題(答案用紙4)</h2>${body}`;
}

/**
 * 資料1 問題冊子 を生成する。テーマJSONのみから決定論的に組み立てる。
 */
function generateBooklet(theme) {
  const meta = theme.meta;
  const tracks = meta.tracks.map((k) => `「${k}:${meta.trackNames[k]}」選択者 → 答案用紙${meta.tracks.indexOf(k) + 1}及び答案用紙4`);

  const body = `<h1>第1部 問題編</h1>
<h2>模擬試験「第二次試験」(設計製図) 問 題 集</h2>
<p>[注意事項]<br/>
1. この問題集は、「Ⅰ.設計課題」、「Ⅱ.計画条件」及び「Ⅲ.建築基本設計図」のもとで、建築設備基本計画及び建築設備基本設計製図を行うものです。<br/>
2. 建築設備基本計画は、必須問題(${theme.requiredQuestions.length}問)です。<br/>
3. 建築設備基本設計製図は、${meta.tracks.map((k) => meta.trackNames[k]).join('、')}の選択問題(各2問)です。<br/>
4. 使用する答案用紙は、選択するA〜Cの区分によって異なります。<br/>
&nbsp;&nbsp;&nbsp;- ${tracks.join('<br/>&nbsp;&nbsp;&nbsp;- ')}<br/>
5. 解答は、黒鉛筆又はシャープペンを用いて記入して下さい。図面の作成は、フリーハンドでもよいものとします。<br/>
6. 適用すべき法令は、本年1月1日現在において施行されているものとします。<br/>
7. 試験時間の目安:${meta.timeLimitHours}時間(実試験と同じ)</p>
<hr/>
<h2>Ⅰ.設 計 課 題  ${htmlEscape(meta.designTheme)}</h2>
<h2>Ⅱ.計 画 条 件</h2>
${renderOverview(theme.overview)}
<h3>2.建築設備</h3>
${renderEquipmentConditions(theme.equipmentConditions)}
<h2>Ⅲ.建築基本設計図(S=1:400相当・SVG図面仕様)</h2>
<p>実試験ではS=1:400の配置図・各階平面図・主断面図が添付される。本模擬問題では、下記の<strong>図面化仕様</strong>に基づき作成した別添<strong>「資料2 平面図セット」</strong>を建築基本設計図とする。</p>
<h3>図面化仕様</h3>
<p>1) <strong>構造グリッド</strong>:${htmlEscape(theme.drawingSpec.grid)}<br/>
2) <strong>階高・レベル</strong>:${htmlEscape(theme.drawingSpec.levels)}<br/>
3) ${htmlEscape(theme.drawingSpec.note)}<br/>
4) <strong>別添図面</strong>:${htmlEscape(theme.assets.floorplanNote)}</p>
<hr/>
${renderRequiredQuestions(theme.requiredQuestions)}
<hr/>
${meta.tracks.map((k) => renderSelectionTrack(k, meta.trackNames[k], theme.selection[k])).join('<hr/>')}
<hr/>
${renderCommon(theme.common)}
<hr/>
<blockquote><p>解答は<strong>「資料5 答案用紙」</strong>(答案用紙1〜4)に記入すること。模範解答は「資料3」「資料4」参照。</p></blockquote>`;

  return wrapDocument({
    title: '資料1 問題冊子',
    meta,
    coverLines: ['<p>注意事項・計画条件・建築基本設計図(仕様)・必須問題・選択問題A/B/C・共通問題。平面図は資料2、解答記入は資料5(答案用紙)による。</p>'],
    bodyHtml: body,
  });
}

module.exports = { generateBooklet };
