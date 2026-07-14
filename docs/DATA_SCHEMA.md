# テーマデータ・スキーマ (`data/themes/*.json`)

このシステムは「1年分の課題テーマ」を1本のJSONファイルに閉じ込め、`src/generate.js` が
それを読んで問題冊子・答案用紙・模範解答/採点基準の3点セット(HTML)を**決定論的に**組み立てる。
図面(資料2 平面図・資料4 製図模範解答図面)は建築的な創作物のため自動生成の対象外とし、
`assets/<theme>/` 配下の完成済みHTMLをそのまま束ねる(詳細は `docs/SYSTEM_GUIDE.md` §5)。

新しいテーマ(来年度の課題)を作るときは、このスキーマに沿って `data/themes/<theme>.json` を
新規作成すればよい。雛形は `data/themes/_template.json`、内容の書き方ガイドは
`docs/AUTHORING_PROMPT.md` を参照。

## トップレベル構造

```jsonc
{
  "meta": { ... },              // 表紙・共通ヘッダ情報
  "overview": [ ... ],          // Ⅱ.計画条件 1) 建築物等概要 の番号付きリスト
  "equipmentConditions": [ ... ],// Ⅱ.計画条件 2) 建築設備 の節(コージェネ/空調/衛生/電気)
  "drawingSpec": { ... },       // Ⅲ.建築基本設計図の仕様(構造グリッド・階高等) 説明文
  "requiredQuestions": [ ... 11問 ], // 必須問題(建築設備基本計画)
  "selection": { "A": {...}, "B": {...}, "C": {...} }, // 選択問題(製図)
  "common": [ ... 3問 ],        // 共通問題(答案用紙4)
  "scoring": { ... },           // 配点モデル・合格ライン
  "assets": { ... }             // 図面など静的アセットへの参照
}
```

## `meta`
| フィールド | 型 | 内容 |
|---|---|---|
| `id` | string | テーマID(ファイル名と一致。例 `hotel`) |
| `designTheme` | string | 「Ⅰ.設計課題」の名称(例:宴会場・温浴施設のあるシティホテル) |
| `examLabel` | string | 試験表記(通常固定文言) |
| `timeLimitHours` | number | 試験時間の目安 |
| `tracks` | string[] | 選択区分キー。通常 `["A","B","C"]` |
| `trackNames` | object | `{A:"空調・換気設備", B:"給排水衛生設備", C:"電気設備"}` |

## `overview` (配列)
`Ⅱ.計画条件 1) 建築物等概要` の番号付き項目。各要素:
```jsonc
{ "no": 1, "label": "用    途", "value": "ホテル、飲食店及び公衆浴場(…)" }
```
表形式が必要な項目(延べ面積の階別内訳など)は `value` を文字列のまま埋め込む(既存資料の書式踏襲)。

## `equipmentConditions` (配列)
```jsonc
{
  "title": "空調・換気設備",
  "items": ["① 熱源設備は、中央式とする。…", "② …"],
  "table": {                     // 任意。系統表がある場合のみ
    "headers": ["階数","系統名","主要機器","主要機器の設置場所"],
    "rows": [["1階","エントランスロビー・ラウンジ","空調機","1階 設備室1"], ...]
  },
  "note": "※ FCUは、ファンコイルユニットを示す。" // 任意
}
```

## `requiredQuestions` (配列・11要素)
必須問題は**すべて同一の文型テンプレート**で表現できる(採点表・答案用紙の自動生成もこれに依存する):

```jsonc
{
  "no": 1,
  "topic": "大宴会場の空調",              // 答案用紙の欄見出しに使う短縮ラベル
  "target": "2階の大宴会場(可動間仕切により3分割利用が可能)に設ける空調設備",
  "parts": [                              // 1要素=単純設問。2要素以上=多段設問(第8,9,11問型)
    { "label": null, "askCount": 3, "modelAnswers": ["…", "…", "…"], "note": "…(別解メモ、任意)" }
  ],
  "points": 4,
  "scoringPoint": "大空間・変動負荷・分割利用への対応に関する知識" // 採点のポイント(1行)
}
```
- `parts[i].label` が `null` の場合は単一設問文として `「{target}」における計画の要点について{askCount}つ、具体的に記述せよ。` を生成する。
- `parts` が2要素以上のとき(第8・9・11問のパターン)は各 `label` を用いて
  `「{label}」について{askCount}つ、…` を部分ごとに生成し、答案用紙の欄も自動的に分割される。
- `points` の合計は `scoring.sections` の必須問題配点と一致させること(`validate.js` が検査)。

## `selection.<A|B|C>`
```jsonc
{
  "calc": {
    "title": "空調機の能力表・一次エネルギー消費量 / ガスレンジの必要換気量",
    "conditions": ["1) 空調対象の床面積・最大人員:400 m2・300人", "…"],
    "rows": [                      // 答案用紙の計算欄(mechanical に描画される)
      { "label": "送風量", "unit": "m3/h" },
      { "label": "冷却コイルの入口空気の比エンタルピー", "unit": "kJ/kg(DA)" }
    ],
    "modelAnswer": ["<strong>送風量</strong> V = …", "…"],
    "points": 16
  },
  "diagram": {
    "title": "系 統 図(中央式空調設備)",
    "conditions": ["1) 図示記号は…", "…"],
    "zones": ["屋上1","1〜10階","地階 空調熱源設備室","屋外設備置場"], // 答案用紙の帯レイアウトに使用
    "checklist": ["熱源まわり(地階):RH1台+RC1台…", "…"],  // 模範解答の要素チェックリスト
    "commonFailures": ["冷却水系統の欠落", "膨張タンクをポンプ吐出側に接続", "…"],
    "points": 20
  }
}
```

## `common` (配列・3要素)
```jsonc
{
  "no": 3,
  "title": "客室FCU配管図",
  "scale": "1:100",
  "prompt": "「7階客室階平面図(部分)」を用いて…",
  "conditions": ["①FCUは天井カセット型…", "…"],
  "modelAnswer": ["設備室1に冷水・温水立て管…", "…"],
  "scoringBreakdown": [{"item":"リバースリターン成立","points":4}, ...],
  "points": 8
}
```

## `scoring`
```jsonc
{
  "totalPoints": 100,
  "sections": [
    { "name": "必須:基本計画", "ref": "第1問〜第11問", "points": 44,
      "detail": "各問:要点1つにつき最大1.3点×3+文章表現0〜1点。…" },
    { "name": "選択:第1問(計算)", "ref": "能力表/機器表", "points": 16, "detail": "…" },
    { "name": "選択:第2問(系統図)", "ref": "系統図/単線結線図", "points": 20, "detail": "…" },
    { "name": "共通:第3問", "ref": "配管図", "points": 8, "detail": "…" },
    { "name": "共通:第4問", "ref": "配管図", "points": 6, "detail": "…" },
    { "name": "共通:第5問", "ref": "配置図", "points": 6, "detail": "…" }
  ],
  "passLine": {
    "gradeA": 65,
    "criticalFailures": ["計画条件との明らかな矛盾…", "…"],
    "gradeBands": [{"grade":"B","range":"55〜64点"}, {"grade":"C","range":"40〜54点"}, {"grade":"D","range":"39点以下"}],
    "strategyNote": "実試験の傾向から、…"
  }
}
```
`sections[].points` の総和は `totalPoints` と、`requiredQuestions` / `selection.*` / `common[]` の
個別配点合計とも一致させる(`validate.js` が自動検査し、不一致はエラーで停止する)。

## `assets`
```jsonc
{
  "floorplans": "assets/hotel/02_floorplans.html",
  "modelDrawings": "assets/hotel/04_model_drawings.html",
  "floorplanNote": "S=1:400相当。図面1〜4(配置図/地階・1階/2階・3階/基準階)。"
}
```
これらは建築的な創作性が必要なため、生成システムはこの2ファイルを**加工せず束ねるだけ**
(表紙・ページャの付与のみ)。中身の作成方法は `docs/AUTHORING_PROMPT.md` §3 を参照。
