// The body sections, shared by both languages.
import { LIVE, ORDER } from "../src/copy.js";

const li = (items, esc) => items.map((t) => `<li>${esc(t)}</li>`).join("");

export function sections(lang, c, s, rail, esc) {
  const m = s.sectors.marketing, i = s.sectors.insurance;
  const soon = ORDER.filter((id) => !LIVE[id]).map((id) =>
    `<li><span>${esc(s.sectors[id].name)}</span>`
    + `<small>${esc(c.soon)}</small></li>`).join("\n      ");
  return `<section class="hero" id="top" data-cam="hero">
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
  <p>${esc(m.line)}</p>
  <ul class="tags">${li(c.marketingMakes, esc)}</ul>
  <a class="cta" href="${LIVE.marketing.href}">${esc(m.action)}</a>
</section>
<section class="beat" id="insurance" data-cam="1">
  <p class="eyebrow">${esc(i.name)}</p>
  <h2>${esc(c.insuranceH)}</h2>
  <p>${esc(i.line)}</p>
  <ul class="ledger">${li(c.insuranceHas, esc)}</ul>
  <a class="cta" href="${LIVE.insurance.href}">${esc(i.action)}</a>
</section>
<section class="beat more" id="more" data-cam="more">
  <h2>${esc(c.moreH)}</h2>
  <ul class="names">
      ${soon}
  </ul>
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
      <ul><li><a href="${LIVE.marketing.href}">${nm("marketing")}</a></li>
      <li><a href="${LIVE.insurance.href}">${nm("insurance")}</a></li></ul>
    </nav>
    <nav aria-label="${esc(f.company)}"><h3>${esc(f.company)}</h3>
      <ul><li><a href="/about/">${esc(f.about)}</a></li>
      <li><a href="/contact/">${esc(f.contact)}</a></li></ul></nav>
    <nav aria-label="${esc(f.legal)}"><h3>${esc(f.legal)}</h3>
      <ul><li><a href="/privacy/">${esc(f.privacy)}</a></li>
      <li><a href="/terms/">${esc(f.terms)}</a></li></ul></nav>
    <nav aria-label="${esc(c.social)}"><h3>${esc(c.social)}</h3>
      <ul>${social.join("")}</ul></nav>
  </div>
  <p class="made">${esc(f.made)}</p>
  <p class="copy"><bdi>${esc(f.copyright)}</bdi></p>
</footer>`;
}
