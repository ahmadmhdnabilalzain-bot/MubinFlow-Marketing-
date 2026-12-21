// The editor page: a live preview and a panel of controls, in the
// MubinFlow palette with the wordmark, English or Arabic (right to
// left). Colours come only from the palette's custom properties.
import { MARKETING_DEMOS } from "@payroll/marketing-site-shaders";
import { MARKETING_EDITOR_CLIENT } from "./client";
import { MARKETING_EDITOR_ARABIC_NAME, MARKETING_EDITOR_LANGS,
  MARKETING_EDITOR_WORDS,
  type MarketingEditorLang } from "./i18n";
import { MARKETING_EDITOR_PRESETS } from "./schema";
import { shownLang } from "../../../org/client-arabic/lines";

const CSS = `*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--paper);color:var(--ink);
font:16px/1.5 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}
:focus-visible{outline:3px solid var(--ink);outline-offset:2px;
box-shadow:0 0 0 6px var(--mark)}
header{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;
padding:12px 16px;border-block-end:1px solid
color-mix(in oklch,var(--ink) 18%,transparent)}
header img{height:28px;width:auto;display:block}
header h1{font-size:18px;margin:0;flex:1;min-width:120px}
.bar{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center}
.bar label{display:flex;align-items:center;gap:8px;min-height:44px}
main{display:flex;flex-direction:column;min-height:calc(100vh - 69px)}
.stage{position:relative;height:42vh;min-height:240px;
background:var(--ink-2)}
.stage canvas,.stage iframe{position:absolute;inset:0;width:100%;
height:100%;border:0;display:block}
#nogl{position:absolute;inset:0;margin:0;padding:24px;color:var(--paper)}
aside{padding:16px;display:flex;flex-direction:column;gap:16px}
aside h2{font-size:16px;margin:0}
fieldset{margin:0 0 12px;padding:8px 12px;border-radius:12px;
border:1px solid color-mix(in oklch,var(--ink) 18%,transparent)}
legend{padding:0 6px;color:var(--text-2);font-size:14px}
.row{display:grid;grid-template-columns:minmax(96px,1fr) 2fr auto;
align-items:center;gap:8px 12px;min-height:44px;margin:4px 0}
.row .lab{font-size:15px}
.val{min-width:3ch;text-align:end;color:var(--text-2);
font-variant-numeric:tabular-nums}
.ctl,.row select,.row input[type=text]{min-height:44px;width:100%;
padding:6px 10px;font:inherit;color:var(--ink);background:var(--paper);
border:1px solid var(--text-3);border-radius:10px;grid-column:span 2}
.rng{width:100%;min-height:44px;margin:0;accent-color:var(--ink)}
.clr{width:44px;height:44px;padding:2px;border:1px solid var(--text-3);
border-radius:10px;background:var(--paper);grid-column:span 2}
.chk{width:24px;height:24px;margin:10px;accent-color:var(--ink)}
.btns{display:flex;flex-wrap:wrap;gap:8px}
button{min-height:44px;min-width:44px;padding:8px 18px;font:inherit;
font-weight:600;border-radius:999px;border:1px solid var(--ink);
background:var(--paper);color:var(--ink);cursor:pointer}
button.main{background:var(--ink);color:var(--paper)}
textarea{width:100%;min-height:120px;font:13px/1.4 ui-monospace,Menlo,
monospace;background:var(--paper);color:var(--ink);
border:1px solid var(--text-3);border-radius:10px;padding:8px;
direction:ltr;text-align:left}
#status,#bytes{color:var(--text-2);font-size:14px}
@media(min-width:900px){main{flex-direction:row}
.stage{flex:1;height:auto;min-height:calc(100vh - 69px)}
aside{width:380px;max-height:calc(100vh - 69px);overflow:auto;
border-inline-start:1px solid
color-mix(in oklch,var(--ink) 18%,transparent)}}`;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/"/g, "&quot;");

export type MarketingEditorPageOptions = { preset: string;
  lang: MarketingEditorLang; section: boolean };

function presetPicker(o: MarketingEditorPageOptions): string {
  const opts = MARKETING_EDITOR_PRESETS.map((n) => `<option value="${n}"`
    + `${n === o.preset ? " selected" : ""}>${n}</option>`).join("");
  return `<select id="preset" class="ctl" style="grid-column:auto;`
    + `width:auto">${opts}</select>`;
}

function langPicker(o: MarketingEditorPageOptions): string {
  const opts = MARKETING_EDITOR_LANGS.map((l) => `<option value="${l}"`
    + `${l === o.lang ? " selected" : ""}>${l === "ar"
      ? MARKETING_EDITOR_ARABIC_NAME : "English"}</option>`).join("");
  return `<select id="lang" class="ctl" style="grid-column:auto;`
    + `width:auto">${opts}</select>`;
}

export function marketingEditorPage(
  o: MarketingEditorPageOptions): string {
  const w = MARKETING_EDITOR_WORDS[o.lang];
  // lang and dir follow whether the words are shown in Arabic (4me)
  const shown = shownLang(o.lang, "editor-words.title");
  const dir = shown === "ar" ? "rtl" : "ltr";
  const boot = JSON.stringify({ preset: o.preset, lang: o.lang,
    section: o.section, words: MARKETING_EDITOR_WORDS })
    .replace(/</g, "\\u003c");
  const hasSection = MARKETING_DEMOS.some((d) => d.name === o.preset);
  const T = (k: string) => esc(w[k] as string);
  return `<!doctype html>
<html lang="${shown}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${T("title")} - MubinFlow</title>
<link rel="stylesheet" href="/palette.css">
<style>${CSS}</style></head><body>
<header><img src="/brand/wordmark.svg" alt="MubinFlow">
<h1>${T("title")}</h1>
<div class="bar"><label>${T("preset")} ${presetPicker(o)}</label>
<label><input type="checkbox" id="section" class="chk"
${o.section ? "checked" : ""}${hasSection ? "" : " disabled"}>
${T("section")}</label>
<label>${T("language")} ${langPicker(o)}</label></div></header>
<main><section class="stage" aria-label="${T("preview")}">
<canvas id="fx" role="img" aria-label="${T("preview")}"></canvas>
<iframe id="sec" title="${T("preview")}" hidden></iframe>
<p id="nogl" hidden>${T("noWebgl")}</p></section>
<aside aria-label="${T("panel")}"><h2>${T("panel")}</h2>
<div id="controls"></div>
<div class="btns"><button id="copy" class="main" type="button">
${T("copy")}</button><button id="export" type="button">${T("export")}
</button><button id="reset" type="button">${T("reset")}</button></div>
<span id="status" role="status" aria-live="polite"></span>
<span id="bytes"></span>
<label for="code">${T("code")}</label>
<textarea id="code" readonly></textarea></aside></main>
<script>window.__EDITOR__=${boot};
document.getElementById("preset").onchange=go;
document.getElementById("lang").onchange=go;
document.getElementById("section").onchange=go;
function go(){var q=new URLSearchParams({
preset:document.getElementById("preset").value,
lang:document.getElementById("lang").value});
if(document.getElementById("section").checked)q.set("section","1");
location.search=q.toString();}</script>
<script>${MARKETING_EDITOR_CLIENT}</script>
</body></html>
`;
}
