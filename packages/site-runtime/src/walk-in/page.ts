// The page as plain HTML, written before any script runs: the words,
// the links, the contact line and every product's own page. The 3D is
// laid over this; without it the page is whole.
import type { WalkInLeaf, WalkInSpec } from "./spec";

const esc = (s: string): string => s.replace(/[&<>"']/g,
  (c) => `&#${c.charCodeAt(0)};`);

const picture = (l: WalkInLeaf, alt: string, cls: string): string =>
  `<picture class="${cls}"><source media="(max-aspect-ratio: 9/10)" ` +
  `srcset="${esc(l.screen.narrow)}"><img src="${esc(l.screen.wide)}" ` +
  `alt="${esc(alt)}"></picture>`;

const card = (l: WalkInLeaf, i: number): string =>
  `<li class="wi-leaf" data-leaf="${i}">` +
  picture(l, `The ${l.name} screen`, "wi-card") +
  `<a class="wi-name" href="#/${l.id}">${esc(l.name)}</a>` +
  `<p class="wi-summary">${esc(l.summary)}</p></li>`;

const product = (l: WalkInLeaf, i: number): string =>
  `<article class="wi-page" id="page-${l.id}" data-leaf="${i}" hidden ` +
  `aria-labelledby="h-${l.id}">` +
  `<a class="wi-back" href="#">Back to all systems</a>` +
  picture(l, `The ${l.name} screen`, "wi-full") +
  `<div class="wi-words"><h2 id="h-${l.id}" tabindex="-1">` +
  `${esc(l.name)}</h2><p>${esc(l.summary)}</p><ul>` +
  l.points.map((p) => `<li>${esc(p)}</li>`).join("") +
  `</ul></div></article>`;

const links = (s: WalkInSpec): string => s.links.map((l, i) =>
  `<a class="${i === 0 ? "wi-button" : "wi-link"}" ` +
  `href="${esc(l.href)}">${esc(l.label)}</a>`).join("");

export function pageHtml(s: WalkInSpec): string {
  // the 3D layout is set before first paint, so nothing jumps later
  return `<main class="wi" data-walk-in>
<script>if(window.WebGL2RenderingContext)
document.currentScript.parentElement.classList.add("wi-3d")</script>
<section class="wi-opening"><div class="wi-pin">
<canvas class="wi-canvas" aria-hidden="true"></canvas>
<header class="wi-head"><p class="wi-brand">${esc(s.brand)}</p>
<div class="wi-intro"><h1>${esc(s.headline)}</h1>
<div><p class="wi-lead">${esc(s.lead)}</p>
<nav class="wi-links" aria-label="Actions">${links(s)}</nav></div></div>
</header>
<div class="wi-slot"></div>
<ul class="wi-leaves" aria-label="Our systems">
${s.leaves.map(card).join("\n")}
</ul></div></section>
<footer class="wi-contact" id="contact"><h2>Contact</h2>
<p>${esc(s.contact)}</p></footer>
</main>
${s.leaves.map(product).join("\n")}`;
}
