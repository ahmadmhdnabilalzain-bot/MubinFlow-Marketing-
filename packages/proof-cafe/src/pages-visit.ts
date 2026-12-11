// The visit page: address, hours, notes and a drawn map.
import type { Copy, Lang } from "./content";

export const DIRECTIONS = "https://www.google.com/maps/search/" +
  "?api=1&query=Warehouse+Row+Al+Quoz+Industrial+3+Dubai";

type Btn = (href: string, label: string) => string;

// A stylised map, drawn in code: Sheikh Zayed Road, Warehouse Row and
// the roastery marked with an ember. Shapes only, so no text to flip.
function mapSvg(t: Copy): string {
  return `<svg class="map" viewBox="0 0 400 300" role="img" ` +
    `aria-label="${t.visit.mapAlt}"><rect width="400" height="300" ` +
    `fill="#e9dcc3"/><rect y="40" width="400" height="46" fill="#cdbd9d"/>` +
    `<path d="M60 86V230H340" stroke="#fff" stroke-width="16" ` +
    `fill="none" stroke-linejoin="round"/>` +
    `<g fill="#cdbd9d"><rect x="90" y="110" width="70" height="40"/>` +
    `<rect x="180" y="110" width="70" height="40"/>` +
    `<rect x="90" y="170" width="70" height="40"/>` +
    `<rect x="270" y="150" width="60" height="50"/></g>` +
    `<circle cx="340" cy="230" r="20" fill="#f06a2c" opacity=".3"/>` +
    `<circle cx="340" cy="230" r="9" fill="#a93a0c"/></svg>`;
}

export function visitMain(_lang: Lang, t: Copy, btn: Btn): string {
  const v = t.visit;
  const hours = v.hours.map(([d, h]) => `<dt>${d}</dt><dd>${h}</dd>`)
    .join("");
  const notes = v.notes.map((n) => `<li>${n}</li>`).join("");
  return `<section class="dark page-head"><div class="wrap">
<p class="eyebrow">${t.brand}</p><h1>${v.h1}</h1>
<p class="lead">${v.lead}</p>
<div class="cta">${btn(DIRECTIONS, v.cta)}</div></div></section>
<section class="sec"><div class="wrap visit">
<div id="address"><h2>${v.addressH}</h2>
<address>${v.address.join("<br>")}</address>
<h2>${v.hoursH}</h2><dl class="hours">${hours}</dl>
<h2>${v.notesH}</h2><ul class="notes">${notes}</ul></div>
<div data-reveal>${mapSvg(t)}</div></div></section>`;
}
