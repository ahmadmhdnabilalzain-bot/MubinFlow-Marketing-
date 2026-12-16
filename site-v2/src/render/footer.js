import { esc, isolate } from "./util.js";

function social(t) {
  return t.social.map((a) => `<li><a href="${esc(a.url)}" target="_blank"
    rel="noopener noreferrer"><bdi lang="en">${esc(a.name)}</bdi></a></li>`)
    .join("");
}

// Only pages that are built are linked (LEDGER 4kl). With none, no column.
function legal(t) {
  if (!t.legalLinks.length) return "";
  const f = t.footer;
  return `    <nav aria-label="${esc(f.legal)}"><h2>${esc(f.legal)}</h2>
      <ul>${t.legalLinks.map(([h, l]) =>
        `<li><a href="${h}">${esc(l)}</a></li>`).join("")}</ul></nav>`;
}

export function footer(t) {
  const f = t.footer;
  const prod = ["marketing", "insurance"].map((id) =>
    `<li><a href="#${id}">${esc(t.sectors[id].name)}</a></li>`).join("");
  return `
<footer class="foot">
  <div class="foot__top">
    <div class="foot__brand">
      <img src="/brand/mubinflow-wordmark-paper.svg" alt="MubinFlow"
        width="145" height="20">
      <p>${esc(f.tagline)}</p></div>
    <nav aria-label="${esc(f.product)}"><h2>${esc(f.product)}</h2>
      <ul>${prod}<li><a href="#family">${esc(t.family.h)}</a></li></ul></nav>
    <nav aria-label="${esc(f.company)}"><h2>${esc(f.company)}</h2>
      <ul><li><a href="https://quotesdone-technologies.com"
        rel="noopener">${esc(f.about)}</a></li>
      ${social(t)}</ul></nav>
${legal(t)}
  </div>
  <div class="foot__base">
    <p>${isolate(f.made)} ${esc(f.licence)}.</p>
    <p>${esc(f.copyright)}</p>
  </div>
</footer>`;
}
