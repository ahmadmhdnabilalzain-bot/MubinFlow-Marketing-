import { esc } from "./util.js";
import { PRODUCTS, hrefFor, built } from "../content/products.js";

function item(t, p) {
  const name = esc(t.sectors[p.id].name);
  const href = built(hrefFor(p, t.prefix));
  const mark = esc(p.live ? t.ui.live : t.ui.soon);
  const label = href
    ? `<a href="${href}" class="wall__word">${name}</a>`
    : `<span class="wall__word">${name}</span>`;
  return `<li class="wall__item reveal-clip${p.live ? " is-live" : ""}">
    ${label}
    <small>${mark}</small></li>`;
}

export function family(t) {
  return `
<section class="wall" id="family" aria-labelledby="h-family">
  <div class="wall__head">
    <h2 id="h-family" class="wall__h">${esc(t.family.h)}</h2>
    <p>${esc(t.family.lede)}</p>
  </div>
  <ul class="wall__list">${PRODUCTS.map((p) => item(t, p)).join("")}</ul>
</section>`;
}
