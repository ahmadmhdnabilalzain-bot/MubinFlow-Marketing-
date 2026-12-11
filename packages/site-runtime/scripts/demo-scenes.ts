// The 3D scenes demo page (WR1), in English and Arabic. The Arabic
// lines are demo text for layout only, pending the attested-usage
// check (4cx).
const BLOCKS = ["turntable", "particles", "glass", "camera-path", "grid"];
const TXT = {
  en: { dir: "ltr", title: "3D scenes", note: "Every block has a poster." },
  ar: { dir: "rtl", title: "مشاهد ثلاثية الأبعاد",
    note: "لكل مشهد صورة بديلة." },
} as const;

const CSS = `body{margin:0;background:#101418;color:#eef;
font:16px/1.6 system-ui,sans-serif}section{padding:1rem 1.25rem}
.blk{position:relative;block-size:22rem;border-radius:12px;
background:#1b2230;overflow:hidden}
.tall{block-size:240vh}.tall .blk{position:sticky;top:0;block-size:100vh}
.blk img{position:absolute;inset:0;inline-size:100%;block-size:100%;
object-fit:contain;opacity:.6}`;

export function scenesPage(lang: "en" | "ar"): string {
  const t = TXT[lang];
  const tall = new Set(["particles", "camera-path"]);
  const body = BLOCKS.map((b) => {
    const blk = `<div class="blk" id="b-${b}" role="img" aria-label="${b}">` +
      `<img src="/poster.svg" alt="" width="320" height="320"></div>`;
    return tall.has(b) ? `<section><div class="tall" id="s-${b}">${blk}` +
      `</div></section>` : `<section>${blk}</section>`;
  }).join("");
  return `<!doctype html>
<html lang="${lang}" dir="${t.dir}"><head><meta charset="utf-8">
<title>${t.title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${CSS}</style></head><body>
<header><section><h1>${t.title}</h1><p>${t.note}</p></section></header>
<main>${body}</main>
<script type="module" src="/scenes.js"></script></body></html>`;
}

export const scenePages = { "scenes.en.html": scenesPage("en"),
  "scenes.ar.html": scenesPage("ar") };
