// Page-top blocks: navigation, heroes, logo strip and numbers.
import type { MarketingBlock, MarketingBlockCtx } from "./types";
import { esc, icon } from "./html";

const nav = ({ t }: MarketingBlockCtx): string =>
  `<header class="mt-nav"><div class="mt-wrap">`
  + `<a class="mt-brand" href="#top">${esc(t.brand)}</a>`
  + `<nav aria-label="Main">${t.nav.map((n) =>
    `<a href="#${esc(n)}">${esc(n)}</a>`).join("")}</nav>`
  + `<a class="mt-btn pri" href="#contact">${esc(t.cta)}</a>`
  + `</div></header>`;

const actions = ({ t }: MarketingBlockCtx): string =>
  `<div class="mt-acts"><a class="mt-btn pri" href="#contact">`
  + `${esc(t.cta)} ${icon("arrow")}</a>`
  + `<a class="mt-btn" href="#pricing">${esc(t.cta2)}</a></div>`;

const heroText = (c: MarketingBlockCtx): string =>
  `<div class="mt-rise"><p class="mt-eyebrow">${esc(c.t.eyebrow)}</p>`
  + `<h1>${esc(c.t.title)}</h1>`
  + `<p class="mt-lead mt-muted">${esc(c.t.lead)}</p>${actions(c)}`
  + `<p class="mt-proof mt-muted">${esc(c.t.proof)}</p></div>`;

const heroSplit = (c: MarketingBlockCtx): string =>
  `<section class="mt-hero" id="top"><div class="mt-wrap">`
  + `${heroText(c)}<div class="mt-art" role="img" aria-label="${
    esc(c.t.brand)}"></div></div></section>`;

const heroCentre = (c: MarketingBlockCtx): string =>
  `<section class="mt-hero centre" id="top"><div class="mt-wrap">`
  + `${heroText(c)}</div></section>`;

const heroStats = (c: MarketingBlockCtx): string =>
  `<section class="mt-hero centre" id="top"><div class="mt-wrap">`
  + `${heroText(c)}<div class="mt-stats mt-rise" style="width:100%">`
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
  + `${t.footer.flatMap((f) => f.links).slice(0, 6).map((l) =>
    `<span>${esc(l)}</span>`).join("")}</div></div></section>`;

const stats = ({ t }: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap"><div class="mt-stats">`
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
