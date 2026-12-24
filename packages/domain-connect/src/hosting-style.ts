// The look of the pack: ink on white, one deep teal, an amber warning;
// every part starts near its heading and no step is cut across pages.
export const PACK_CSS = [
  "*{box-sizing:border-box}",
  "body{margin:0;color:#14222b;font:11pt/1.55 system-ui,'DejaVu Sans',"
    + "sans-serif}",
  "html[lang=ar] body{font-family:PackArabic,system-ui,sans-serif;"
    + "line-height:1.55;font-size:11pt}",
  "header{background:#0f4c5c;color:#fff;border-radius:10px;"
    + "padding:26px 28px 22px}",
  "header h1{margin:6px 0 4px;font-size:26pt;line-height:1.2}",
  "header .for{margin:0;opacity:.85}",
  "header .dom{margin:0;font-size:14pt;color:#a9e2da}",
  ".lead{margin:14px 0 10px;font-size:12pt}",
  "table{border-collapse:collapse;width:100%;margin:0 0 12px}",
  "th,td{border-bottom:1px solid #d5dee2;padding:7px 8px;"
    + "text-align:start;vertical-align:top}",
  ".glance th{width:42%;color:#4a5d66;font-weight:600}",
  ".rec th{background:#eaf3f4}",
  "h3{margin:14px 0 4px;font-size:12pt}",
  "section{margin-top:20px}",
  // a short part stays whole; a long one keeps three lines each side
  "section{break-inside:avoid}",
  "section.long{break-inside:auto}",
  ".long li:nth-child(-n+2){break-after:avoid}",
  ".long li:nth-last-child(-n+2){break-before:avoid}",
  ".warn,.msg{break-after:avoid}",
  ".time{margin:0 0 10px;font-weight:600}",
  ".done,footer{break-before:avoid}",
  "h2{font-size:15pt;margin:0 0 10px;color:#0f4c5c;display:flex;gap:10px;"
    + "align-items:center;break-after:avoid;border-bottom:2px solid #0f4c5c;"
    + "padding-bottom:5px}",
  ".n{background:#0f4c5c;color:#fff;border-radius:50%;width:26px;"
    + "height:26px;display:inline-flex;align-items:center;"
    + "justify-content:center;font-size:12pt;flex:none}",
  "ol{list-style:none;margin:0;padding:0}",
  "ol li{display:grid;grid-template-columns:20px 1fr;column-gap:10px;"
    + "margin:0 0 9px;break-inside:avoid}",
  "ol li p{margin:0}",
  ".box{width:13px;height:13px;border:1.6px solid #0f4c5c;border-radius:3px;"
    + "margin-top:4px}",
  "figure{grid-column:2;margin:6px 0 0}",
  "img{max-width:78%;max-height:55mm;border:1px solid #c4d0d5;"
    + "border-radius:6px}",
  ".warn{background:#fdf1d6;border-inline-start:5px solid #d99100;"
    + "padding:10px 12px;border-radius:6px;margin:0 0 10px;"
    + "break-inside:avoid}",
  ".msg{background:#f2f6f7;border:1px dashed #8aa3ac;border-radius:8px;"
    + "padding:12px;white-space:pre-wrap;font:10pt/1.6 'DejaVu Sans Mono',"
    + "monospace;break-inside:avoid}",
  "html[lang=ar] .msg{font-family:PackArabic,monospace}",
  "bdi{unicode-bidi:isolate}",
  ".done{margin-top:18px;font-weight:700;color:#0f4c5c}",
  "footer{margin-top:14px;font-size:8pt;color:#5d6f77;"
    + "border-top:1px solid #d5dee2;padding-top:6px}",
  "footer ul{margin:0;padding-inline-start:16px;word-break:break-all}",
  ".stamp{position:fixed;top:45%;left:5%;right:5%;text-align:center;"
    + "transform:rotate(-24deg);font-size:30pt;font-weight:800;"
    + "color:rgba(200,30,30,.18);z-index:9}",
].join("\n");
