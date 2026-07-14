'use strict';

// 資料1〜5すべてで共通して使うCSS。テーマに依存しない「文書パッケージング」の一部。
const BASE_CSS = `
body{font-family:'Hiragino Sans','Noto Sans JP','Yu Gothic',sans-serif;max-width:1180px;margin:24px auto;padding:0 20px;color:#1a1a1a;line-height:1.75;font-size:14.5px}
h1{font-size:24px;border-bottom:3px solid #1a3c6e;padding-bottom:8px}
h2{font-size:19px;background:#eef2f8;border-left:6px solid #1a3c6e;padding:6px 10px;margin-top:34px}
h3{font-size:16px;border-bottom:1px solid #999;padding-bottom:4px;margin-top:26px}
table{border-collapse:collapse;margin:14px 0;font-size:13px}
th,td{border:1px solid #888;padding:5px 9px;vertical-align:top}
th{background:#f0f3f7}
blockquote{background:#f7f7f2;border-left:4px solid #b5a642;margin:12px 0;padding:8px 14px;font-size:13px}
figure{margin:26px 0;text-align:center}
figure svg{width:100%;height:auto;border:1px solid #ddd;background:#fff}
figcaption{font-size:13px;color:#555;margin-top:6px}
.page{page-break-after:always}
.cover{border:2px solid #1a3c6e;padding:26px 30px;margin-bottom:30px;background:#fbfcfe}
.cover h1{border:none;margin:4px 0}
.cover p{margin:4px 0;color:#444}
.scorebox{background:#fbfcfe;border:1px solid #1a3c6e;padding:10px 14px;margin:10px 0;font-size:13px}
.badge{display:inline-block;background:#1a3c6e;color:#fff;border-radius:3px;padding:1px 8px;font-size:12px;margin-left:8px}
@media print{body{max-width:none;margin:8mm}figure svg{border:none}}
`;

function htmlEscape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * ドキュメント全体をラップする(表紙+本文)。5点セット共通のパッケージング処理。
 */
function wrapDocument({ title, meta, subtitle, coverLines, bodyHtml }) {
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>${htmlEscape(title)}</title><style>${BASE_CSS}</style></head><body>` +
    `<div class="cover"><p>${htmlEscape(meta.examLabel)}</p><h1>${htmlEscape(title)}</h1>` +
    `<p>設計課題:${htmlEscape(meta.designTheme)}</p>` +
    coverLines.map((l) => `<p>${l}</p>`).join('') +
    `</div>` +
    bodyHtml +
    `</body></html>`;
}

module.exports = { BASE_CSS, wrapDocument, htmlEscape };
