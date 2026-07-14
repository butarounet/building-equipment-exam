'use strict';

const { crossCheck } = require('./scoring');

/**
 * テーマJSONの構造的・内容的な整合性を検査する。
 * ここでのエラーは「試験として成立しない」レベルの欠陥(必須問題数が違う、配点が合わない等)。
 * 品質(文章の巧拙・工学的な妥当性)は docs/QUALITY_CHECKLIST.md による人手/LLMレビューの範囲。
 */
function validateTheme(theme) {
  const errors = [];

  if (!theme.meta || !theme.meta.id) errors.push('meta.id がありません');
  if (!theme.meta || !Array.isArray(theme.meta.tracks) || theme.meta.tracks.length === 0) {
    errors.push('meta.tracks が不正です');
  }

  if (!Array.isArray(theme.requiredQuestions) || theme.requiredQuestions.length !== 11) {
    errors.push(`requiredQuestions は11問である必要があります(実際:${(theme.requiredQuestions || []).length}問)`);
  } else {
    theme.requiredQuestions.forEach((q, i) => {
      if (q.no !== i + 1) errors.push(`requiredQuestions[${i}].no が連番になっていません(期待:${i + 1}, 実際:${q.no})`);
      if (!q.parts || q.parts.length === 0) errors.push(`第${q.no}問: parts が空です`);
      (q.parts || []).forEach((p, pi) => {
        if (!p.askCount || p.askCount < 1) errors.push(`第${q.no}問 parts[${pi}]: askCount が不正です`);
        if (!p.modelAnswers || p.modelAnswers.length !== p.askCount) {
          errors.push(`第${q.no}問 parts[${pi}]: modelAnswers の数(${(p.modelAnswers || []).length})が askCount(${p.askCount})と一致しません`);
        }
      });
      if (!q.points) errors.push(`第${q.no}問: points がありません`);
    });
  }

  for (const k of (theme.meta ? theme.meta.tracks : [])) {
    const sel = theme.selection && theme.selection[k];
    if (!sel) { errors.push(`selection.${k} がありません`); continue; }
    if (!sel.calc || !sel.calc.rows || sel.calc.rows.length === 0) errors.push(`selection.${k}.calc.rows が空です`);
    if (!sel.diagram || !sel.diagram.checklist || sel.diagram.checklist.length === 0) errors.push(`selection.${k}.diagram.checklist が空です`);
  }

  if (!Array.isArray(theme.common) || theme.common.length !== 3) {
    errors.push(`common は3問である必要があります(実際:${(theme.common || []).length}問)`);
  }

  if (!theme.scoring) {
    errors.push('scoring がありません');
  } else {
    errors.push(...crossCheck(theme));
  }

  if (!theme.assets || !theme.assets.floorplans || !theme.assets.modelDrawings) {
    errors.push('assets.floorplans / assets.modelDrawings の参照がありません(資料2/資料4はテーマごとの静的アセットとして必須)');
  }

  return errors;
}

module.exports = { validateTheme };
