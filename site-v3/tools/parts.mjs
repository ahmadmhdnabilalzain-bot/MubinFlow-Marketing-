// The body sections, shared by both languages.
import { ORDER } from "../src/copy.js";
import { hrefOf } from "./shell.mjs";

const demo = (lang) => `${hrefOf(lang, "contact")}?sector=insurance`;

const rich = (s, esc) => (s.includes("<bdi") ? s : esc(s));
const li = (items, esc) => items.map((t) => `<li>${rich(t, esc)}</li>`)
  .join("");

const NARROW = "(max-width: 700px), (max-aspect-ratio: 3/2)";
const WIDE = "(min-width: 701px) and (min-aspect-ratio: 3/2)";
const set = (n, ws, e) => ws.map((w) => `/hero/${n}-${w}.${e} ${w}w`)
  .join(", ");

function shot(lang, c, esc) {
  const w = [1920, 1280], p = [1152, 828], n = `hero-${lang}`;
  const src = (m, name, ws, sz) => ["avif", "webp"].map((e) =>
    `<source media="${m}" type="image/${e}" sizes="${sz}"
      srcset="${set(name, ws, e)}">`).join("\n    ");
  return `<figure class="shot">
  <picture>
    ${src(NARROW, "hero-phone", p, "100vw")}
    ${src(WIDE, n, w, "100vw")}
    <img src="/hero/${n}-1920.webp" width="1920" height="1080"
      alt="${esc(c.shotAlt)}" fetchpriority="high" decoding="async">
  </picture>
  <figcaption class="made-note">${esc(c.madeNote)}</figcaption>
</figure>`;
}

export function preloads(lang) {
  const one = (m, n, ws) => `<link rel="preload" as="image" media="${m}"
  type="image/avif" imagesrcset="${set(n, ws, "avif")}" imagesizes="100vw"
  fetchpriority="high">`;
  return [one(NARROW, "hero-phone", [1152, 828]),
    one(WIDE, `hero-${lang}`, [1920, 1280])].join("\n");
}

export function sections(lang, c, s, rail, esc) {
  const m = s.sectors.marketing, i = s.sectors.insurance;
  return `<section class="hero" id="top" data-cam="hero">
  ${shot(lang, c, esc)}
  <p class="eyebrow">${esc(c.heroEyebrow)}</p>
  <h1>${esc(c.heroH1)}</h1>
  <p class="lede">${esc(c.heroSub)}</p>
  <nav class="rail" aria-label="${esc(c.railLabel)}">
    <p class="rail-title">${esc(c.heroAction)}</p>
    <ul>
      ${rail}
    </ul>
  </nav>
</section>
<section class="beat" id="marketing" data-cam="0">
  <p class="eyebrow">${esc(m.name)}</p>
  <h2>${esc(c.marketingH)}</h2>
  <p>${rich(m.line, esc)}</p>
  <ul class="tags">${li(c.marketingMakes, esc)}</ul>
  <a class="cta" href="${hrefOf(lang, "marketing")}"
    aria-label="${esc(c.ctaMarketing)}">${esc(m.action)}</a>
</section>
<section class="beat" id="insurance" data-cam="1">
  <p class="eyebrow">${esc(i.name)}</p>
  <h2>${esc(c.insuranceH)}</h2>
  <p>${rich(i.line, esc)}</p>
  <ul class="ledger">${li(c.insuranceHas, esc)}</ul>
  <a class="cta" href="${demo(lang)}"
    aria-label="${esc(c.ctaInsurance)}">${esc(i.action)}</a>
</section>
<section class="beat more" id="more" data-cam="more">
  <h2>${esc(c.moreH)}</h2>
</section>`;
}

export function footer(lang, c, s, esc, accounts) {
  const f = s.footer, p = s.plate;
  const nm = (id) => esc(s.sectors[id].name);
  const social = accounts.map((a) => `<li><a href="${a.url}" rel="noopener"
    lang="en">${esc(a.name)}</a></li>`);
  return `<footer class="company" id="company" data-cam="end">
  <div class="plate">
    <p class="eyebrow">${esc(p.label)}</p>
    <p class="name"><bdi>${esc(p.name)}</bdi></p>
    <p>${esc(p.place)}</p>
    <p class="licence">${esc(f.licence)}</p>
  </div>
  <p class="tagline">${esc(f.tagline)}</p>
  <div class="cols">
    <nav aria-label="${esc(f.product)}"><h3>${esc(f.product)}</h3>
      <ul><li><a href="${hrefOf(lang, "marketing")}">${nm("marketing")}</a></li>
      <li><a href="${demo(lang)}">${nm("insurance")}</a></li></ul>
    </nav>
    <nav aria-label="${esc(f.company)}"><h3>${esc(f.company)}</h3>
      <ul><li><a href="${hrefOf(lang, "about")}">${esc(f.about)}</a></li>
      <li><a href="${hrefOf(lang, "contact")}">${esc(f.contact)}</a>
      </li></ul></nav>
    <nav aria-label="${esc(f.legal)}"><h3>${esc(f.legal)}</h3>
      <ul><li><a href="${hrefOf(lang, "privacy")}">${esc(f.privacy)}</a></li>
      <li><a href="${hrefOf(lang, "terms")}">${esc(f.terms)}</a></li></ul></nav>
    <nav aria-label="${esc(c.social)}"><h3>${esc(c.social)}</h3>
      <ul>${social.join("")}</ul></nav>
  </div>
  <p class="made">${rich(f.made, esc)}</p>
  <p class="copy"><bdi>${esc(f.copyright)}</bdi></p>
</footer>`;
}
