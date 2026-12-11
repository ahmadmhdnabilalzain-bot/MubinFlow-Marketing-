import { AREAS } from "./content-home";
import { EXPERTISE as X } from "./content-expertise";
import { tx, type Lang } from "./i18n";
import { arrow, document_ } from "./shell";

const num = (i: number): string => String(i + 1).padStart(2, "0");

export function expertisePage(lang: Lang): string {
  const toc = AREAS.map((a, i) => `<a href="#${a.id}"><span class="num">${
    num(i)}</span> ${tx(a.name, lang)}</a>`).join("");
  const areas = AREAS.map((a, i) => `<section class="area" id="${a.id}"
aria-labelledby="h-${a.id}" data-reveal><div class="wrap g">
<div class="c-1-4"><span class="no num">${num(i)}</span>
<h2 class="h2" id="h-${a.id}">${tx(a.name, lang)}</h2></div>
<div class="c-5-12"><p class="lede">${tx(a.body, lang)}</p>
<p class="small" style="margin-block-start:1.4rem"><strong>${
  tx(X.workLabel, lang)}</strong></p>
<ul>${a.work.map((w) => `<li>${tx(w, lang)}</li>`).join("")}</ul>
<a class="btn ghost" href="#contact">${tx(X.action, lang)} ${arrow()}</a>
</div></div></section>`).join("\n");
  const main = `<section class="hero"><div class="wrap g">
<div class="c-1-8"><p class="eyebrow">${tx(X.eyebrow, lang)}</p>
<h1 class="h1">${tx(X.h1, lang)}</h1>
<p class="lede">${tx(X.lede, lang)}</p></div>
<nav class="c-1-12 toc-list" aria-label="${tx(X.index, lang)}">${toc}</nav>
</div></section>
${areas}`;
  return document_("expertise", lang,
    { title: tx(X.title, lang), description: tx(X.description, lang) },
    main);
}
