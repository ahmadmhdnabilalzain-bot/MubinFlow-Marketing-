// Demo page for the interaction blocks, in English and Arabic.
// ARABIC: demo text for layout only, pending the attested-usage check.
import { makeTokens, tokensCss } from "../src/tokens";

interface Copy {
  lang: "en" | "ar"; dir: "ltr" | "rtl"; title: string; sound: string[];
  btn: string; card: string; img: string; load: string;
}
const EN: Copy = { lang: "en", dir: "ltr", title: "Interaction demo",
  sound: ["Sound on", "Sound off"], btn: "Hover me", card: "A tilting card",
  img: "A picture that ripples", load: "Loading" };
const AR: Copy = { lang: "ar", dir: "rtl", title: "عرض التفاعل",
  sound: ["الصوت يعمل", "الصوت متوقف"], btn: "مرر هنا",
  card: "بطاقة تميل", img: "صورة تتموج", load: "جار التحميل" };

const POSTER = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200">' +
  '<rect width="320" height="200" fill="#3373E6"/>' +
  '<circle cx="160" cy="100" r="60" fill="#F2B134"/></svg>');

const CSS = `*{box-sizing:border-box}body{margin:0;background:var(--c-bg);
color:var(--c-text);font:var(--text-m)/1.6 system-ui,sans-serif;
padding:var(--space-5)}
#pre{position:fixed;inset:0;display:grid;place-items:center;z-index:99;
background:var(--c-bg);transition:opacity .4s}
#pre[data-state=done]{opacity:0}
.mag{display:inline-block;padding:var(--space-3) var(--space-5);
background:var(--c-accent);color:var(--c-on-accent);border:0;
border-radius:var(--radius-m);font:inherit;margin:var(--space-5)}
.card{inline-size:16rem;padding:var(--space-5);background:var(--c-surface);
border:1px solid var(--c-border);border-radius:var(--radius-l);
margin:var(--space-5)}
.pic{position:relative;inline-size:20rem;max-inline-size:100%}
.pic img{display:block;inline-size:100%;block-size:auto}`;

export function interactPage(c: Copy): string {
  const t = makeTokens({ primary: "#1F4FB5", secondary: "#0E6B5C",
    accent: "#F2B134" });
  return `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}">
<head><meta charset="utf-8"><title>${c.title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${tokensCss(t)}\n${CSS}</style></head><body>
<div id="pre" aria-label="${c.load}"><p data-preloader-count>0%</p></div>
<h1>${c.title}</h1>
<button class="mag" data-magnetic id="mag">${c.btn}</button>
<div class="card" id="card"><h2>${c.card}</h2></div>
<div class="pic" id="pic"><img id="pimg" alt="${c.img}" width="320"
height="200" src="${POSTER}"></div>
<p><a href="/index.ar.html" data-transition>${c.title}</a></p>
<script type="module" src="/interact.js"
data-sound-on="${c.sound[0]}" data-sound-off="${c.sound[1]}"></script>
</body></html>`;
}
export const interactPages = {
  "interact.en.html": interactPage(EN), "interact.ar.html": interactPage(AR),
};
