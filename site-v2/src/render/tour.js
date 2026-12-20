import { esc, words, isolate } from "./util.js";
import { PRODUCTS, hrefFor, built } from "../content/products.js";

function shot(t, c) {
  const p = PRODUCTS.find((x) => x.id === c.id);
  if (!p || !p.screen) return "";
  return `<img class="chapter__shot" src="${p.screen}" alt="${esc(c.alt)}"
    width="${p.size[0]}" height="${p.size[1]}" loading="lazy">`;
}

function action(t, c) {
  const p = PRODUCTS.find((x) => x.id === c.id);
  const href = p && built(hrefFor(p, t.prefix));
  if (!c.action || !href) return "";
  return `<a class="btn" href="${href}" data-magnet>
    <span>${esc(c.action)}</span></a>`;
}

function button(t, label) {
  const href = built(`${t.prefix}/contact/`);
  return href ? `<a class="btn" href="${href}" data-magnet>
      <span>${esc(label)}</span></a>` : "";
}

function chapter(t, c, i) {
  const line = c.id === "soon" ? esc(c.line) : isolate(c.line);
  return `
<section class="chapter chapter--${c.id}" id="${c.id}" data-ch="${i + 1}"
  aria-labelledby="h-${c.id}">
  <p class="chapter__count">${esc(c.count)}</p>
  <h2 id="h-${c.id}" class="chapter__h" aria-label="${esc(c.h)}">
    ${words(c.h)}</h2>
  <p class="chapter__line">${line}</p>
  ${action(t, c)}${shot(t, c)}
</section>`;
}

export function tour(t) {
  const h = t.hero;
  const sfx = t.lang === "ar" ? "-ar" : "";
  return `
<div class="tour" id="tour">
  <div class="stage" aria-hidden="false">
    <picture class="poster">
      <source media="(max-width: 699px)"
        srcset="/posters/mubinflow-products-hall-tall${sfx}.webp">
      <img src="/posters/mubinflow-products-hall-wide${sfx}.webp"
        alt="${esc(h.still)}" width="1600" height="1000"
        fetchpriority="high"></picture>
    <canvas class="gl" id="gl" aria-hidden="true"></canvas>
    <p class="stage__index" aria-hidden="true" dir="ltr"><b data-index>1</b>
      <span>/ ${t.tour.length + 1}</span></p>
  </div>
  <section class="chapter chapter--hero" data-ch="0" aria-labelledby="h1">
    <h1 id="h1" class="chapter__h" aria-label="${esc(h.h1)}">
      ${words(h.h1)}</h1>
    <p class="chapter__line">${esc(h.lede)}</p>
    ${button(t, t.cta)}
    <a class="cue" href="#marketing">${esc(h.cue)}</a>
  </section>
  ${t.tour.map((c, i) => chapter(t, c, i)).join("")}
</div>`;
}
