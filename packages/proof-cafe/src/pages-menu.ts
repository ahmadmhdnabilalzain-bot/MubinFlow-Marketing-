// The menu page: drinks with filters, and the three beans.
import type { Copy, Lang } from "./content";
import { FILE } from "./files";

type Btn = (href: string, label: string) => string;
const fmt = (lang: Lang, n: number): string =>
  new Intl.NumberFormat(lang === "ar" ? "ar-AE" : "en-AE").format(n);

function drinks(lang: Lang, t: Copy): string {
  const m = t.menu;
  return m.drinks.map((d) => `<li class="row" data-kind="${d.kind}">` +
    `<h3>${d.name}</h3><span class="p">${fmt(lang, d.price)} ` +
    `<small>${m.currency}</small></span>` +
    `<span class="note">${d.note}</span></li>`).join("");
}

function beans(lang: Lang, t: Copy): string {
  const m = t.menu;
  return m.beans.map((b) => {
    const dots = [1, 2, 3, 4, 5].map((i) =>
      `<i class="${i <= b.roast ? "on" : ""}"></i>`).join("");
    return `<article class="bean" data-reveal><h3>${b.name}</h3>` +
      `<p class="origin">${b.origin}</p><p class="notes">${b.notes}</p>` +
      `<div class="dots" role="img" aria-label="${m.roast} ` +
      `${fmt(lang, b.roast)} / ${fmt(lang, 5)}"><span>${m.roast}</span>` +
      `${dots}</div></article>`;
  }).join("");
}

export function menuMain(lang: Lang, t: Copy, btn: Btn): string {
  const m = t.menu;
  const filters = Object.entries(m.filters).map(([k, v]) =>
    `<button type="button" data-filter="${k}" aria-pressed="${
      k === "all"}">${v}</button>`).join("");
  return `<section class="dark page-head"><div class="wrap">
<p class="eyebrow">${t.brand}</p><h1>${m.h1}</h1>
<p class="lead">${m.lead}</p>
<div class="cta">${btn(FILE.visit, t.home.visitCta)}</div></div></section>
<section class="sec"><div class="wrap"><h2>${m.drinksH}</h2>
<div class="filters" role="group" aria-label="${m.drinksH}">${filters}</div>
<ul class="rows" data-rows>${drinks(lang, t)}</ul></div></section>
<section class="sec stats"><div class="wrap"><h2>${m.beansH}</h2>
<div class="beans">${beans(lang, t)}</div></div></section>`;
}
