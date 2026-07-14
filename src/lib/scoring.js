'use strict';

const { htmlEscape } = require('./style');

/** scoring.sections の配点をテーマ内の各設問配点と突き合わせ、内部矛盾を検出する。 */
function crossCheck(theme) {
  const errors = [];
  const sc = theme.scoring;
  const sectionTotal = sc.sections.reduce((a, s) => a + s.points, 0);
  if (sectionTotal !== sc.totalPoints) {
    errors.push(`scoring.sections の合計(${sectionTotal})が totalPoints(${sc.totalPoints})と一致しません`);
  }
  const reqPoints = theme.requiredQuestions.reduce((a, q) => a + q.points, 0);
  const reqSection = sc.sections.find((s) => s.name.startsWith('必須'));
  if (reqSection && reqSection.points !== reqPoints) {
    errors.push(`必須問題の配点合計(${reqPoints})が scoring 側(${reqSection.points})と一致しません`);
  }
  for (const k of theme.meta.tracks) {
    const sel = theme.selection[k];
    const calcSection = sc.sections.find((s) => s.name.includes('第1問'));
    const diagSection = sc.sections.find((s) => s.name.includes('第2問'));
    if (calcSection && sel.calc.points !== calcSection.points) {
      errors.push(`選択${k}第1問の配点(${sel.calc.points})が scoring 側(${calcSection.points})と一致しません`);
    }
    if (diagSection && sel.diagram.points !== diagSection.points) {
      errors.push(`選択${k}第2問の配点(${sel.diagram.points})が scoring 側(${diagSection.points})と一致しません`);
    }
  }
  for (const q of theme.common) {
    const sec = sc.sections.find((s) => s.name.includes(`第${q.no}問`));
    if (sec && sec.points !== q.points) {
      errors.push(`共通第${q.no}問の配点(${q.points})が scoring 側(${sec.points})と一致しません`);
    }
    const bdTotal = (q.scoringBreakdown || []).reduce((a, b) => a + b.points, 0);
    if (q.scoringBreakdown && bdTotal !== q.points) {
      errors.push(`共通第${q.no}問の scoringBreakdown 合計(${bdTotal})が points(${q.points})と一致しません`);
    }
  }
  return errors;
}

function renderScoringSection(theme) {
  const sc = theme.scoring;
  const rows = sc.sections.map((s) =>
    `<tr><td>${htmlEscape(s.name)}</td><td>${htmlEscape(s.ref)}</td><td>${s.points}点</td><td>${htmlEscape(s.detail)}</td></tr>`
  ).join('');
  const bands = sc.passLine.gradeBands.map((b) => `評価${b.grade}相当:${b.range}`).join(' / ');
  const failures = sc.passLine.criticalFailures.map(htmlEscape).map((f) => `<li>${f}</li>`).join('');

  return `<hr/><h1>第4部 配点と合格ライン(目安)</h1>
<p>実試験は素点非公表で、採点結果を評価A〜Dの4段階に区分し「評価A」のみ合格とされる。本模擬問題では自己採点のため${sc.totalPoints}点満点の配点モデルを設定する。</p>
<h2>4-1 配点モデル(${sc.totalPoints}点)</h2>
<table><thead><tr><th>区分</th><th>設問</th><th>配点</th><th>内訳・評価ポイント</th></tr></thead><tbody>${rows}</tbody></table>
<h2>4-2 合格ライン(目安)</h2>
<ul>
<li><strong>評価A(合格)相当:${sc.passLine.gradeA}点以上</strong>、かつ次の「重大な不整合」がないこと。</li>
${failures}
<li>${htmlEscape(bands)}</li>
<li>${htmlEscape(sc.passLine.strategyNote)}</li>
</ul>`;
}

module.exports = { crossCheck, renderScoringSection };
