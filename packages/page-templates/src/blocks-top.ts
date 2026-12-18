// Page-top blocks: navigation, heroes, logo strip and numbers.
import type { MarketingBlock, MarketingBlockCtx } from "./types";
import { esc, icon } from "./html";

const nav = ({ t }: MarketingBlockCtx): string =>
  `<header class="mt-nav"><div class="mt-wrap">`
  + `<a class="mt-brand" href="#top">${esc(t.brand)}</a>`
  + `<nav aria-label="Main">${t.nav.map((n) =>
    `<a href="#${esc(n)}">${esc(n)}</a>`).join("")}</nav>`
  + `<a class="mt-btn pri" href="#contact">${esc(t.cta)}</a>`
  + `<details class="mt-menu"><summary aria-label="Menu">${icon("menu")}`
  + `</summary><div>${t.nav.map((n) =>
    `<a href="#${esc(n)}">${esc(n)}</a>`).join("")}</div></details>`
  + `</div></header>`;

const actions = ({ t }: MarketingBlockCtx): string =>
  `<div class="mt-acts"><a class="mt-btn pri" href="#contact">`
  + `${esc(t.cta)} ${icon("arrow")}</a>`
  + `<a class="mt-btn" href="#pricing">${esc(t.cta2)}</a></div>`;

const heroText = (c: MarketingBlockCtx, proof = true): string =>
  `<div class="mt-rise"><p class="mt-eyebrow">${esc(c.t.eyebrow)}</p>`
  + `<h1>${esc(c.t.title)}</h1>`
  + `<p class="mt-lead mt-muted">${esc(c.t.lead)}</p>${actions(c)}`
  + `${proof ? `<p class="mt-proof mt-muted">${esc(c.t.proof)}</p>` : ""}`
  + `</div>`;

/** An eight-point star lattice, drawn in code, in the text colour. */
const ART = `<svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice"`
  + ` aria-hidden="true"><defs><pattern id="mt-star" width="64" `
  + `height="64" patternUnits="userSpaceOnUse"><g fill="none" `
  + `stroke="currentColor" stroke-width="1.2" opacity=".55">`
  + `<path d="M32 4 40 24 60 32 40 40 32 60 24 40 4 32 24 24z"/>`
  + `<path d="M0 0 16 16M64 0 48 16M0 64 16 48M64 64 48 48"/>`
  + `<circle cx="32" cy="32" r="6"/></g></pattern></defs>`
  + `<rect class="mt-pat" x="-64" y="-64" width="448" height="368" `
  + `fill="url(#mt-star)"/></svg>`;

const heroSplit = (c: MarketingBlockCtx): string =>
  `<section class="mt-hero" id="top"><div class="mt-wrap">`
  + `${heroText(c)}<div class="mt-art${c.art ? " photo" : ""}" `
  + `role="img" aria-label="${esc(c.t.brand)}">${c.art ? "" : ART}`
  + `</div></div></section>`;

const heroCentre = (c: MarketingBlockCtx): string =>
  `<section class="mt-hero centre" id="top"><div class="mt-wrap">`
  + `${heroText(c)}${c.art ? `<div class="mt-banner" role="img" `
    + `aria-label="${esc(c.t.brand)}"></div>` : ""}</div></section>`;

const heroStats = (c: MarketingBlockCtx): string =>
  `<section class="mt-hero centre" id="top"><div class="mt-wrap">`
  + `${heroText(c, false)}<div class="mt-stats mt-rise" `
  + `style="width:100%">`
  + `${c.t.stats.map((s) => `<div><b>${esc(s.value)}</b>`
    + `<span class="mt-muted">${esc(s.label)}</span></div>`).join("")}`
  + `</div></div></section>`;

const heroCard = (c: MarketingBlockCtx): string =>
  `<section class="mt-hero" id="top"><div class="mt-wrap">`
  + `${heroText(c)}<div class="mt-card mt-rise"><h3>${esc(c.t.brand)}`
  + `</h3><p class="mt-muted">${esc(c.t.city)}</p>`
  + `<table class="mt-tbl"><tbody>${c.t.rows.slice(0, 4).map((r) =>
    `<tr><td>${esc(r.name)}</td><td>${esc(r.value)}</td></tr>`).join("")}`
  + `</tbody></table></div></div></section>`;

const logos = ({ t }: MarketingBlockCtx): string =>
  `<section class="mt-sec" style="padding-block:24px"><div `
  + `class="mt-wrap"><p class="mt-muted" style="text-align:center;`
  + `margin-bottom:12px">${esc(t.proof)}</p><div class="mt-logos">`
  + `${t.features.slice(0, 5).map((f) =>
    `<span>${esc(f.title)}</span>`).join("")}</div></div></section>`;

const stats = ({ t, h }: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap"><h2>${esc(h.stats)}</h2>`
  + `<div class="mt-stats">`
  + `${t.stats.map((s) => `<div class="mt-rise"><b>${esc(s.value)}</b>`
    + `<span class="mt-muted">${esc(s.label)}</span></div>`).join("")}`
  + `</div></div></section>`;

const B = (id: string, name: string,
  render: MarketingBlock["render"]): MarketingBlock =>
  ({ id, name, controls: [], render });

export const TOP_BLOCKS: MarketingBlock[] = [
  B("nav", "Navigation bar", nav),
  B("hero-split", "Hero, text and art", heroSplit),
  B("hero-centre", "Hero, centred", heroCentre),
  B("hero-stats", "Hero with numbers", heroStats),
  B("hero-card", "Hero with a summary card", heroCard),
  B("logos", "Logo strip", logos),
  B("stats", "Numbers row", stats),
];
