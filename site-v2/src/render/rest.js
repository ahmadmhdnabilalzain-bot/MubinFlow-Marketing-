import { esc, isolate } from "./util.js";
import { PRODUCTS, built, hrefFor } from "../content/products.js";

export function company(t) {
  const c = t.company;
  const rows = c.rows.map(([h, p]) =>
    `<div class="rows__row reveal"><dt>${esc(h)}</dt>
      <dd>${isolate(p)}</dd></div>`)
    .join("");
  return `
<section class="company" aria-labelledby="h-company">
  <div class="company__head">
    <h2 id="h-company">${esc(c.h)}</h2>
    <p class="company__plate"><strong lang="en">${esc(c.plate.name)}</strong>
      <span>${esc(c.plate.place)}</span></p>
  </div>
  <dl class="rows">${rows}</dl>
</section>`;
}

export function faq(t) {
  const items = t.faq.items.map(([q, a]) => `
  <details class="faq__item reveal"><summary>${isolate(q)}</summary>
    <p>${isolate(a)}</p></details>`).join("");
  return `
<section class="faq" id="questions" aria-labelledby="h-faq">
  <h2 id="h-faq">${esc(t.faq.h)}</h2>
  <div class="faq__list">${items}</div>
</section>`;
}

// Buttons only where their page is built (LEDGER 4kl).
function acts(t) {
  const contact = built(`${t.prefix}/contact/`);
  const second = built(hrefFor(
    PRODUCTS.find((x) => x.id === "marketing"), t.prefix));
  const a = [];
  if (contact) a.push(`<a class="btn" href="${contact}" data-magnet>
        <span>${esc(t.cta)}</span></a>`);
  if (second) a.push(`<a class="link" href="${second}">
        ${esc(t.close.second)}</a>`);
  return a.length ? `<p class="closer__acts">${a.join("")}</p>` : "";
}

export function closer(t) {
  const c = t.close;
  return `
<section class="closer" aria-labelledby="h-close">
  <img class="closer__mark" src="/brand/mubinflow-wordmark-paper.svg"
    alt="" width="1600" height="222" loading="lazy"
    data-depth>
  <div class="closer__body reveal">
    <h2 id="h-close">${esc(c.h)}</h2>
    <p>${esc(c.line)}</p>
    ${acts(t)}
  </div>
</section>`;
}
