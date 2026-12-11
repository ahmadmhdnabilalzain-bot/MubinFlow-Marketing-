// One page template for both languages: the copy decides the words,
// the direction and the font; the markup and the rules are shared.
import { CSS, FONTS } from "./css";
import type { Copy } from "./copy";

const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;");

const words = (t: string): string => t.split(/\s+/).filter(Boolean)
  .map((w) => `<span class="w">${esc(w)}</span>`).join(" ");

const note = (n: Copy["notes"][number], i: number): string =>
  `<div class="note" data-note="${i}"><b>${esc(n.tag)}</b><div>` +
  `<h3>${esc(n.name)}</h3><p>${esc(n.text)}</p></div></div>`;

const card = (c: Copy["craft"][number], i: number): string =>
  `<article class="card" data-card="${i}">` +
  `<span class="big">${esc(c.big)}</span><h3>${esc(c.h)}</h3>` +
  `<p>${esc(c.p)}</p></article>`;

const HEAD = (c: Copy, font: string): string => `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}">
<head><meta charset="utf-8"><title>${esc(c.title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(c.lead)}">
<meta name="color-scheme" content="dark">
<script>document.documentElement.classList.add("js");${c.lang === "ar"
  ? "" : `if(/[?&]lang=ar/.test(location.search))location.replace("/ar/");`}
</script>
<link rel="preload" href="/fonts/${font}.woff2" as="font"
type="font/woff2" crossorigin>
<link rel="preload" href="/frames/f-000.svg" as="image"
fetchpriority="high">
<style>${FONTS}${CSS}</style></head>`;

const HERO = (c: Copy): string => `<section class="hero" id="hero"
aria-labelledby="h1"><div class="stage">
<img src="/frames/f-000.svg" width="1200" height="800"
alt="${esc(c.poster)}" fetchpriority="high">
<canvas id="seq" aria-hidden="true"></canvas><div class="scrim"></div>
<div class="hero-copy"><h1 id="h1">${esc(c.h1)}</h1>
<p>${esc(c.lead)}</p>
<a class="cta" href="${c.ctaHref}">${esc(c.cta)}</a></div></div></section>`;

const STORY = (c: Copy): string => `<section class="story" id="story">
<p id="story-text"><span class="kicker">${esc(c.storyTitle)}</span>
${words(c.story)}</p></section>`;

const PIN = (c: Copy): string => `<section class="pin" id="pin"
aria-labelledby="notes-h"><div class="pin-in" id="pin-in">
<h2 id="notes-h">${esc(c.notesTitle)}</h2>
${c.notes.map(note).join("")}
<div class="level" role="presentation"><i></i></div></div></section>`;

const TAIL = (c: Copy): string => `<section class="craft" id="craft">
<h2>${esc(c.craftTitle)}</h2>
<div class="cards">${c.craft.map(card).join("")}</div></section>
<section class="reserve" id="reserve"><h2>${esc(c.reserveTitle)}</h2>
<p>${esc(c.reserve)}</p>
<a class="cta" href="mailto:fittings@example.com">${esc(c.reserveCta)}</a>
</section>`;

export function page(c: Copy): string {
  const arabic = c.lang === "ar";
  const home = arabic ? "/ar/" : "/";
  return `${HEAD(c, arabic ? "amiri-700" : "cormorant-500")}
<body><a class="skip" href="#story">${esc(c.skip)}</a>
<header class="bar"><a class="brand" href="${home}">${esc(c.brand)}</a>
<a href="${c.switchHref}" lang="${arabic ? "en" : "ar"}">
${esc(c.switchLabel)}</a></header>
<main>${HERO(c)}${STORY(c)}${PIN(c)}${TAIL(c)}</main>
<footer><p>${esc(c.foot)}</p></footer>
<script type="module" src="/main.js"></script></body></html>`;
}
