// The opening as plain HTML, written before any script runs: the words,
// the links, the screens and a link to every product's own page. The 3D
// is laid over this; without it the page is whole.
import type { WalkInLeaf, WalkInSpec } from "./spec";

const esc = (s: string): string => s.replace(/[&<>"']/g,
  (c) => `&#${c.charCodeAt(0)};`);

/** The name, its dash drawn in the accent. */
const lettered = (name: string): string =>
  esc(name).replace(" - ", ' <span class="wi-dash">-</span> ');

const card = (l: WalkInLeaf, i: number): string =>
  `<li class="wi-leaf" data-leaf="${i}">` +
  `<a class="wi-card" data-mf-panel href="${esc(l.page)}" tabindex="-1" ` +
  `aria-hidden="true"><img src="${esc(l.screen.file)}" alt=""></a>` +
  `<a class="wi-name" href="${esc(l.page)}">${lettered(l.name)}</a></li>`;

const ARROW = '<svg class="wi-arrow" viewBox="0 0 16 12" ' +
  'aria-hidden="true"><path d="M1 6h13M9 1l5 5-5 5" fill="none" ' +
  'stroke="currentColor" stroke-width="1.6"/></svg>';

const links = (s: WalkInSpec): string => s.links.map((l) =>
  `<a class="wi-${l.kind}" href="${esc(l.href)}">${esc(l.label)}` +
  `${l.kind === "button" ? ARROW : ""}</a>`).join("");

const note = (s: WalkInSpec): string =>
  s.note === undefined ? "" : `<p class="wi-note">${esc(s.note)}</p>`;

const THREAD = '<svg class="wi-thread" viewBox="0 0 170 80" ' +
  'aria-hidden="true"><path d="M4 14H124Q152 14 152 40V54" fill="none" ' +
  'stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/></svg>';

const brand = (s: WalkInSpec): string => s.wordmark ?
  `<img src="${esc(s.wordmark)}" alt="${esc(s.brand)}">` : esc(s.brand);

/** A product page's heading and first paragraph, as it wrote them. */
export function firstWords(html: string): string {
  const found = /<h1\b[^>]*>([\s\S]*?)<\/h1>\s*(?:<p>([\s\S]*?)<\/p>)?/
    .exec(html);
  if (!found) return "";
  const [, head, para] = found;
  return `<h1>${head}</h1>${para === undefined ? "" : `<p>${para}</p>`}`;
}

/** Shown under the arriving screen, so the walk never ends on a bare
 * frame. */
const arriving = (words: string, i: number): string => words === "" ? "" :
  `<div class="wi-first" data-first="${i}" aria-hidden="true">${words}</div>`;

export function pageHtml(s: WalkInSpec, first: string[] = []): string {
  // the 3D layout is set before first paint, so nothing jumps later
  return `<main class="wi${s.thread ? " wi-warm" : ""}" data-walk-in>
<script>if(window.WebGL2RenderingContext)
document.currentScript.parentElement.classList.add("wi-3d")</script>
<section class="wi-opening"><div class="wi-pin">
<canvas class="wi-canvas" aria-hidden="true"></canvas>
<header class="wi-head"><p class="wi-brand">${brand(s)}${
  s.thread ? THREAD : ""}</p>
<div class="wi-intro"><h1>${esc(s.headline)}</h1>
<div><p class="wi-lead">${esc(s.lead)}</p>
<nav class="wi-links" aria-label="Actions">${links(s)}</nav></div></div>
</header>
<div class="wi-slot"></div>
<ul class="wi-leaves" aria-label="Our systems">
${s.leaves.map(card).join("\n")}
</ul>${note(s)}${first.map(arriving).join("")}</div></section>
</main>`;
}
