import { ARTICLE } from "./content-article";
import { AREAS, HOME } from "./content-home";
import { relLink, tx, type Lang } from "./i18n";
import { REDLINE as R } from "./content-redline";
import { arrow, document_, esc } from "./shell";

function redline(lang: Lang): string {
  const draft = R.draft[lang].map((p) => typeof p === "string" ? esc(p) :
    `<span class="cut">${esc(p.cut)}</span>`).join("");
  return `<section class="redline" aria-labelledby="rt"><div class="stick">
<div class="wrap g"><div class="c-1-4"><p class="eyebrow">${
    tx(R.eyebrow, lang)}</p><h2 class="h2" id="rt" style="margin-block:.6rem">${
    tx(R.title, lang)}</h2><p class="small">${tx(R.note, lang)}</p></div>
<div class="c-5-12"><p class="small"><strong>${tx(R.draftLabel, lang)}
</strong></p><p class="draft">${draft}</p>
<p class="small" style="margin-block-start:2rem"><strong>${
    tx(R.plainLabel, lang)}</strong></p>
<p class="plain h2">${tx(R.plain, lang)}</p></div></div></div></section>`;
}

const num = (i: number): string => String(i + 1).padStart(2, "0");

export function homePage(lang: Lang): string {
  const t = <K extends keyof typeof HOME>(k: K) =>
    tx(HOME[k] as never, lang) as string;
  const link = (id: "expertise" | "article" | "home", hash = ""): string =>
    relLink("home", lang, id, lang, hash);
  const facts = HOME.facts.map((f) => `<div class="fact"><b class="num">${
    f.n}</b><span>${tx(f.label, lang)}</span></div>`).join("");
  const rows = AREAS.map((a, i) => `<a class="row" data-reveal
href="${link("expertise", "#" + a.id)}"><span class="no num">${num(i)}</span>
<span class="nm">${tx(a.name, lang)}<span class="ln">${tx(a.line, lang)}
</span></span>${arrow()}</a>`).join("\n");
  const pr = HOME.principles.map((p) => `<div class="card" data-reveal>
<h3 class="h3">${tx(p.h, lang)}</h3><p>${tx(p.p, lang)}</p></div>`).join("");
  const main = `<section class="hero"><div class="wrap g">
<div class="c-1-8">
<p class="eyebrow">${t("eyebrow")}</p>
<h1 class="h1">${t("h1")}</h1>
<p class="lede">${t("lede")}</p>
<a class="btn" href="#contact">${t("action")} ${arrow()}</a>
</div>
<div class="c-1-12"><div class="facts">${facts}</div></div>
</div></section>
<hr class="hair draw">
${redline(lang)}
<section class="sec" aria-labelledby="mt"><div class="wrap g">
<div class="c-1-4"><p class="eyebrow">01</p>
<h2 class="h2" id="mt" style="margin-block-start:.6rem">${t("mattersTitle")}
</h2><p class="small" style="margin-block-start:.8rem">${t("mattersLede")}</p>
</div>
<div class="c-5-12 index">${rows}
<p style="margin-block-start:1.4rem"><a href="${link("expertise")}">${
  t("more")}</a></p></div></div></section>
<hr class="hair draw">
<section class="sec deep" aria-labelledby="pt"><div class="wrap">
<p class="eyebrow">02</p>
<h2 class="h2" id="pt" style="margin-block:.6rem 2rem">${t("principlesTitle")}
</h2><div class="three">${pr}</div></div></section>
<section class="sec" aria-labelledby="nt"><div class="wrap g">
<div class="c-1-4"><p class="eyebrow">03</p>
<h2 class="h2" id="nt" style="margin-block-start:.6rem">${t("notesTitle")}
</h2></div>
<div class="c-5-12" data-reveal><p class="eyebrow">${t("notesTag")}</p>
<h3 class="h2" style="margin-block:.6rem 1rem"><a href="${link("article")}"
style="color:inherit;text-decoration:none">${tx(ARTICLE.h1, lang)}</a></h3>
<p class="lede">${tx(ARTICLE.standfirst, lang)}</p>
<p style="margin-block-start:1.2rem"><a href="${link("article")}">${
  t("notesRead")} ${arrow()}</a></p></div></div></section>`;
  return document_("home", lang,
    { title: t("title"), description: t("description") }, main);
}
