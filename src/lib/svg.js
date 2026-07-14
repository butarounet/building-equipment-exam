'use strict';

// 答案用紙SVGを組み立てるための小さなプリミティブ群。座標のハードコードを避け、
// コンテンツ量(設問数・項目数)から必要な高さを都度計算する「オートレイアウト」方式。

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function rect(x, y, w, h, cls) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`;
}

function text(x, y, cls, s, opts = {}) {
  const anchor = opts.anchor ? ` text-anchor="${opts.anchor}"` : '';
  return `<text x="${x}" y="${y}" class="${cls}"${anchor}>${esc(s)}</text>`;
}

function line(x1, y1, x2, y2, cls) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
}

const STYLE_DEFS = `
text{font-size:11px;fill:#222;font-family:'Hiragino Sans','Noto Sans JP',sans-serif}
.b{font-size:14px;font-weight:bold}.bb{font-size:16px;font-weight:bold}
.sm{font-size:8.5px;fill:#555}.xs{font-size:7.5px;fill:#666}
.fr{fill:#fff;stroke:#333;stroke-width:1.2}
.fr2{fill:#fff;stroke:#111;stroke-width:2}
.eq{fill:#ececec;stroke:#333;stroke-width:1.2}
.rule{stroke:#aaa;stroke-width:.7}
.ln{stroke:#333;stroke-width:1.2;fill:none}
.dash{stroke:#666;stroke-dasharray:5 4;fill:none}
`;

function svgDocument(viewW, viewH, inner) {
  return `<svg viewBox="0 0 ${viewW} ${viewH}" xmlns="http://www.w3.org/2000/svg"><style>${STYLE_DEFS}</style>${inner}</svg>`;
}

module.exports = { esc, rect, text, line, svgDocument };
