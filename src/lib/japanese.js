'use strict';

// 建築設備士試験の設問文で使う「〜つ」表記(和語数詞)。8個(=八つ)程度まであれば十分。
const KANJI_COUNT = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

function countPhrase(n) {
  if (n < 1 || n > 10) throw new Error(`countPhrase: unsupported count ${n}`);
  return `${KANJI_COUNT[n]}つ`;
}

/**
 * 必須問題の設問文を組み立てる。
 * - q.statement が明示されていればそれを優先する(単一設問は日本語の自然さを優先し人/LLMが執筆する)。
 * - 未指定の場合、parts配列から機械的に組み立てる(第8・9・11問のような多段設問向けの決定論的パス)。
 *   パターン: 「{label1}について{count1}つ、{label2}について{count2}つ、…、具体的に記述せよ。」
 */
function renderRequiredStatement(q) {
  if (q.statement) return q.statement;
  if (!q.parts || q.parts.length === 0) {
    throw new Error(`第${q.no}問: statement も parts も指定されていません`);
  }
  const clauses = q.parts.map((p) => {
    const label = p.label || q.target;
    if (!label) throw new Error(`第${q.no}問: label/target のいずれも指定されていません`);
    return `${label}について${countPhrase(p.askCount)}`;
  });
  return `${clauses.join('、')}、具体的に記述せよ。`;
}

module.exports = { countPhrase, renderRequiredStatement };
