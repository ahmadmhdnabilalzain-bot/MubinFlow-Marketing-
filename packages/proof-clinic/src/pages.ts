import { ADDRESS, BOOK_CTA, HOURS } from "./content-core";
import { DOCTORS, SERVICES, type Service } from "./content-data";
import { FACTS, HERO, SECTION, STEPS } from "./content-home";
import { DOCTORS_PAGE, SERVICES_PAGE } from "./content-pages";
import { hrefOf, t, type Lang } from "./i18n";
import { PEARL, monogram } from "./art";

/** The one primary action of a page: the only data-action. */
export function primary(lang: Lang, label = BOOK_CTA,
  page: "book" = "book"): string {
  return `<a class="btn btn--primary" data-action="primary"
 href="${hrefOf(page, lang)}">${t(label, lang)}</a>`;
}

const price = (s: Service, lang: Lang): string => {
  const p = SERVICES_PAGE;
  const n = s.from.toLocaleString("en-US");
  return lang === "ar" ? `${t(p.from, lang)} ${n} ${t(p.aed, lang)}`
    : `${t(p.from, lang)} ${n}`;
};

function serviceCard(s: Service, lang: Lang): string {
  return `<li class="card"><h3>${t(s.name, lang)}</h3>
<p>${t(s.blurb, lang)}</p><p class="meta">${s.minutes}
${t(SERVICES_PAGE.minutes, lang)} · <span>${price(s, lang)}</span></p>
</li>`;
}

function doctorCard(d: (typeof DOCTORS)[number], lang: Lang): string {
  const ini = lang === "ar" ? t(d.name, lang).split(" ")[1]!.slice(0, 1)
    : t(d.name, lang).split(" ").slice(1).map((w) => w[0]).join("");
  return `<li class="doc">${monogram(ini, d.hue)}<div>
<h3>${t(d.name, lang)}</h3><p class="role">${t(d.role, lang)}</p>
<p>${t(d.focus, lang)}</p>
<p class="meta">${t(DOCTORS_PAGE.speaks, lang)}: ${t(d.langs, lang)}</p>
</div></li>`;
}

export function home(lang: Lang): string {
  const facts = FACTS.map((f) => `<li><strong>${t(f.value, lang)}
</strong><span>${t(f.label, lang)}</span></li>`).join("");
  const steps = STEPS.map((s, i) => `<li><span class="n">${i + 1}
</span><h3>${t(s.title, lang)}</h3><p>${t(s.text, lang)}</p></li>`)
    .join("");
  return `<section class="hero"><div class="wrap hero__in">
<div class="hero__text"><p class="eyebrow">${t(HERO.eyebrow, lang)}</p>
<h1>${t(HERO.title, lang)}</h1><p class="lead">${t(HERO.lead, lang)}</p>
<div class="hero__act">${primary(lang)}
<p class="trust">${t(HERO.trust, lang)}</p></div></div>
<div class="hero__art">${PEARL}</div></div></section>
<section class="facts"><div class="wrap"><ul>${facts}</ul></div></section>
<section class="block"><div class="wrap"><h2>${t(SECTION.services, lang)}
</h2><ul class="grid">${SERVICES.slice(0, 6).map((s) =>
    serviceCard(s, lang)).join("")}</ul>
<p class="more"><a href="${hrefOf("services", lang)}">
${t(SECTION.all, lang)}</a></p></div></section>
<section class="block block--tint"><div class="wrap">
<h2>${t(SECTION.steps, lang)}</h2><ol class="steps">${steps}</ol>
</div></section>
<section class="block"><div class="wrap"><h2>${t(SECTION.doctors, lang)}
</h2><ul class="docs">${DOCTORS.slice(0, 2).map((d) =>
    doctorCard(d, lang)).join("")}</ul>
<p class="more"><a href="${hrefOf("doctors", lang)}">
${t(DOCTORS_PAGE.title, lang)}</a></p></div></section>
${visit(lang)}${closing(lang)}`;
}

function visit(lang: Lang): string {
  return `<section class="block block--tint"><div class="wrap visit">
<h2>${t(SECTION.visit, lang)}</h2><p>${t(ADDRESS, lang)}</p>
<p>${t(HOURS, lang)}</p></div></section>`;
}

function closing(lang: Lang): string {
  return `<section class="closing"><div class="wrap">
<h2>${t(SECTION.cta, lang)}</h2><p>${t(SECTION.ctaText, lang)}</p>
<a class="btn btn--light" href="${hrefOf("book", lang)}">
${t(BOOK_CTA, lang)}</a></div></section>`;
}

export function services(lang: Lang): string {
  const p = SERVICES_PAGE;
  return `<section class="intro"><div class="wrap">
<h1>${t(p.title, lang)}</h1><p class="lead">${t(p.lead, lang)}</p>
<div class="hero__act">${primary(lang, p.cta)}</div></div></section>
<section class="block"><div class="wrap"><ul class="grid">
${SERVICES.map((s) => serviceCard(s, lang)).join("")}</ul></div>
</section>${closing(lang)}`;
}

export function doctors(lang: Lang): string {
  const p = DOCTORS_PAGE;
  return `<section class="intro"><div class="wrap">
<h1>${t(p.title, lang)}</h1><p class="lead">${t(p.lead, lang)}</p>
<div class="hero__act">${primary(lang, p.cta)}</div></div></section>
<section class="block"><div class="wrap"><ul class="docs">
${DOCTORS.map((d) => doctorCard(d, lang)).join("")}</ul></div>
</section>${closing(lang)}`;
}
