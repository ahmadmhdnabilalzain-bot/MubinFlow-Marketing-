import { ARTICLE as A } from "./content-article";
import { EMAIL, REF } from "./content-common";
import { relLink, tx, type Lang } from "./i18n";
import { arrow, document_, esc } from "./shell";

export function articlePage(lang: Lang): string {
  const toc = A.qs.map((q) => `<li><a href="#q${q.n}">${
    tx(q.h, lang)}</a></li>`).join("");
  const qs = A.qs.map((q) => `<section class="q" id="q${q.n}"
aria-labelledby="qh${q.n}"><span class="qn num" aria-hidden="true">${q.n}
</span><h2 class="h2" id="qh${q.n}">${tx(q.h, lang)}</h2>${
    q.p.map((p) => `<p>${tx(p, lang)}</p>`).join("")}</section>`).join("");
  const rows = A.rows.map(([a, b, d]) => `<tr><th scope="row">${
    tx(a, lang)}</th><td>${tx(b, lang)}</td><td class="n num">${d}</td></tr>`)
    .join("");
  const [c1, c2, c3] = A.cols;
  const main = `<div class="progress" aria-hidden="true"></div>
<article><header class="art-head"><div class="wrap g">
<div class="c-1-9"><p class="eyebrow">${tx(A.tag, lang)}</p>
<h1 class="h1">${tx(A.h1, lang)}</h1>
<p class="lede">${tx(A.standfirst, lang)}</p>
<dl class="meta">
<div><dt>${tx(A.by, lang)}</dt></div>
<div><dt>${tx(A.dateLabel, lang)}</dt><dd><time datetime="${A.isoDate}">${
  tx(A.date, lang)}</time></dd></div>
<div><dt>${tx(A.readLabel, lang)}</dt><dd>${tx(A.read, lang)}</dd></div>
<div><dt>${tx(A.refLabel, lang)}</dt><dd><bdi class="num">${REF}</bdi></dd>
</div></dl></div></div></header>
<hr class="hair draw">
<div class="sec"><div class="wrap g">
<nav class="c-1-3 toc" aria-label="${esc(tx(A.toc, lang))}">
<strong>${tx(A.toc, lang)}</strong><ol>${toc}</ol></nav>
<div class="c-4-12 body">${qs.replace(/<\/section><section class="q" id="q4"/,
  `</section><blockquote class="pull" data-reveal>${tx(A.quote, lang)}` +
  `</blockquote><section class="q" id="q4"`)}
<div class="tablewrap" data-reveal><table class="tbl">
<caption>${tx(A.tableTitle, lang)}</caption><thead><tr><th scope="col">${
  tx(c1!, lang)}</th><th scope="col">${tx(c2!, lang)}</th>
<th scope="col" class="n">${tx(c3!, lang)}</th></tr></thead>
<tbody>${rows}</tbody></table></div>
<p class="note">${tx(A.note, lang)}</p>
<p class="small" style="margin-block-start:1rem">${tx(A.contactLead, lang)}
<a href="mailto:${EMAIL}"><bdi>${EMAIL}</bdi></a>.</p>
<p style="margin-block-start:1.4rem"><a href="${relLink("article", lang,
  "home", lang, "#nt")}">${tx(A.back, lang)}</a> ${arrow()}</p>
</div></div></div></article>`;
  return document_("article", lang,
    { title: tx(A.title, lang), description: tx(A.description, lang) },
    main);
}
