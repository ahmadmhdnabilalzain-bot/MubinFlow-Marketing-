// The demo page in English and Arabic. Arabic lines are demo text for
// layout only: the attested-usage check (4cx) must pass before any
// Arabic like this is shown to a client.
import { makeTokens, tokensCss } from "../src/tokens";
import { HIDE_CSS } from "../src/reveal";
import { transitionCss } from "../src/transitions";

interface Copy {
  lang: "en" | "ar"; dir: "ltr" | "rtl"; title: string; h1: string;
  lead: string; label: string; cards: [string, string][]; other: string;
  otherHref: string; cta: string;
}
const EN: Copy = {
  lang: "en", dir: "ltr", title: "Demo site", label: "A turning cube",
  h1: "A calm site that loads fast and moves with care",
  lead: "Motion that respects the reader, and a fallback for every path.",
  cards: [["Fast first paint", "The poster shows at once."],
    ["Reduced motion", "Everything is visible and still."],
    ["Two languages", "Layout mirrors for right-to-left."]],
  other: "العربية", otherHref: "/index.ar.html", cta: "Get started",
};
// ARABIC: demo only, pending the attested-usage check (4cx).
const AR: Copy = {
  lang: "ar", dir: "rtl", title: "موقع تجريبي", label: "مكعب يدور",
  h1: "موقع هادئ يفتح بسرعة ويتحرك بعناية",
  lead: "حركة تحترم القارئ، وبديل لكل حالة.",
  cards: [["أول عرض سريع", "تظهر الصورة فورا."],
    ["حركة أقل", "كل شيء ظاهر وثابت."],
    ["لغتان", "ينعكس التخطيط للكتابة من اليمين."]],
  other: "English", otherHref: "/index.en.html", cta: "ابدأ الآن",
};

const CSS = `*{box-sizing:border-box}body{margin:0;background:var(--c-bg);
color:var(--c-text);font:var(--text-m)/1.6 system-ui,sans-serif}
a{color:var(--c-link)}a:focus-visible,button:focus-visible{outline:3px
solid var(--c-focus);outline-offset:2px}
header,section,footer{padding:var(--space-6) var(--space-5);
max-inline-size:60rem;margin-inline:auto}
nav{display:flex;gap:var(--space-4);justify-content:space-between}
.hero{position:relative;overflow:hidden;min-block-size:24rem;
border-radius:var(--radius-l);isolation:isolate}
.hero-bg{position:absolute;inset:0;z-index:-1}
.hero3d{position:absolute;inset-block:0;inset-inline-end:0;
inline-size:min(50%,20rem);aspect-ratio:1}
.hero3d img,.hero3d canvas,.hero3d video{position:absolute;inset:0;
inline-size:100%;block-size:100%;object-fit:contain}
h1{font-size:var(--text-xxl);line-height:1.2;max-inline-size:14em;
padding:var(--space-6) var(--space-5);margin:0;color:var(--c-on-primary)}
.cta{display:inline-block;margin:var(--space-5);padding:var(--space-3)
var(--space-5);background:var(--c-accent);color:var(--c-on-accent);
border-radius:var(--radius-m);text-decoration:none}
.cards{display:grid;gap:var(--space-4);
grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))}
.card{background:var(--c-surface);border:1px solid var(--c-border);
padding:var(--space-5);border-radius:var(--radius-m)}
.spacer{block-size:60vh}`;

export function demoPage(c: Copy): string {
  const t = makeTokens({ primary: "#1F4FB5", secondary: "#0E6B5C",
    accent: "#F2B134" });
  const cards = c.cards.map(([h, p]) =>
    `<article class="card" data-reveal="end"><h3>${h}</h3><p>${p}</p>` +
    `</article>`).join("");
  return `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}">
<head><meta charset="utf-8"><title>${c.title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${tokensCss(t)}\n${CSS}\n${HIDE_CSS}\n${transitionCss(false)}</style>
</head><body>
<header><nav><strong>${c.title}</strong>
<a href="${c.otherHref}" data-transition>${c.other}</a></nav></header>
<main><section><div class="hero" id="hero">
<div class="hero-bg" id="bg" style="background:var(--c-primary)"></div>
<h1 id="h1">${c.h1}</h1><a class="cta" href="#more">${c.cta}</a>
<div class="hero3d" id="h3d" role="img" aria-label="${c.label}">
<img src="/poster.svg" alt="" width="320" height="320"></div></div></section>
<section><p data-reveal>${c.lead}</p></section>
<div class="spacer"></div>
<section id="more"><div class="cards">${cards}</div></section>
<div class="spacer"></div></main>
<footer><p>${c.title}</p></footer>
<script type="module" src="/main.js"></script></body></html>`;
}

const SCROLL_CSS = `body{margin:0;font:1rem/1.6 system-ui,sans-serif}
.pin{position:relative}.pin-in{display:grid;place-items:center;
background:#123}.pin-in h2{color:#fff;font-size:3rem;
opacity:calc(0.2 + var(--pin,0) * 0.8)}
.hs{position:relative}.hs-view{overflow:hidden}
.track{display:flex;gap:1rem;inline-size:max-content;padding:2rem}
.panel{inline-size:70vw;block-size:50vh;background:#e8eef9;
display:grid;place-items:center;font-size:2rem;border-radius:1rem}
.seq{block-size:200vh;position:relative}
.seq canvas{position:sticky;inset-block-start:0;inline-size:100%;
block-size:100vh;display:block}
.kinetic{font-size:3rem;font-weight:300;padding:2rem}
.mq{overflow:hidden}.mq-strip{display:flex;gap:2rem;inline-size:max-content}
.stats{display:flex;gap:3rem;padding:4rem 2rem}
.stat b{font-size:3rem;display:block}
.clip{margin:4rem 2rem;block-size:12rem;background:#f2b134}`;

function scrollPage(c: Copy): string {
  const items = ["One", "Two", "Three", "Four"].map((x) =>
    `<div class="panel">${x}</div>`).join("");
  return `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}">
<head><meta charset="utf-8"><title>${c.title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${SCROLL_CSS}</style></head><body>
<section class="pin" id="pin"><div class="pin-in" id="pin-in">
<h2>${c.h1}</h2></div></section>
<section class="hs" id="hs"><div class="hs-view"><div class="track"
id="track">${items}</div></div></section>
<section class="seq" id="seq"><canvas id="seq-canvas"
role="img" aria-label="${c.label}"></canvas></section>
<p class="kinetic" id="kinetic">${c.lead}</p>
<div class="mq"><div class="mq-strip" id="marquee">
<span>${c.cards[0]![0]}</span><span>${c.cards[1]![0]}</span>
<span>${c.cards[2]![0]}</span></div></div>
<div class="stats"><div class="stat"><b data-count="1250">1250</b>
${c.cards[0]![0]}</div><div class="stat"><b data-count="98">98</b>
${c.cards[1]![0]}</div></div>
<div class="clip" data-clip="start"></div>
<div class="clip" data-clip="circle"></div>
<script type="module" src="/scroll.js"></script></body></html>`;
}

// The same page with the hero far down, to prove near-view loading.
const FAR = demoPage(EN).replace("<main>",
  '<main><div style="block-size:250vh"></div>');

export const pages = { "index.en.html": demoPage(EN),
  "index.ar.html": demoPage(AR), "index.far.html": FAR,
  "scroll.en.html": scrollPage(EN), "scroll.ar.html": scrollPage(AR) };
