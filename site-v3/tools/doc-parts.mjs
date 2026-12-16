// The body of the inner pages: text pages and the contact page.
import { esc, rich, hrefOf } from "./shell.mjs";

const block = (sec) => `<section class="doc-sec">
  <h2>${esc(sec.h)}</h2>
  ${(sec.p || []).map((t) => `<p>${rich(t)}</p>`).join("\n  ")}
  ${sec.ul ? `<ul>${sec.ul.map((t) => `<li>${rich(t)}</li>`).join("")}</ul>`
    : ""}
</section>`;

const cta = (x) =>
  `<p><a class="cta" href="${x.href}">${esc(x.label)}</a></p>`;

export function textBody(pg) {
  return `<main id="main" class="doc">
  <div class="doc-head">
  <p class="eyebrow">${esc(pg.eyebrow)}</p>
  <h1>${esc(pg.h1)}</h1>
  <p class="lede">${rich(pg.lede)}</p>
  ${pg.updated ? `<p class="doc-date">${esc(pg.updated)}</p>` : ""}
  </div>
  <div class="doc-body">
  ${pg.sections.map(block).join("\n")}
  ${pg.cta ? cta(pg.cta) : ""}
  </div>
</main>`;
}

const field = (id, label, extra = "") => `<div class="field">
    <label for="${id}">${esc(label)}</label>
    <input id="${id}" name="${id}" ${extra}>
  </div>`;

export function contactBody(lang, c, s) {
  const err = c.errors, S = s.sectors;
  return `<main id="main" class="doc">
  <div class="doc-head">
  <p class="eyebrow">${esc(s.footer.contact)}</p>
  <h1>${esc(c.h1)}</h1>
  <p class="lede">${rich(c.lede)}</p>
  </div>
  <div class="doc-body">
  <form class="contact" novalidate data-lang="${lang}"
    data-err-required="${esc(err.required)}"
    data-err-email="${esc(err.email)}" data-err-consent="${esc(err.consent)}">
  ${field("name", c.labels.name, 'type="text" autocomplete="name" required')}
  ${field("company", c.labels.company,
    'type="text" autocomplete="organization" required')}
  ${field("email", c.labels.email,
    'type="email" autocomplete="email" inputmode="email" dir="ltr" '
    + "required")}
  <div class="field">
    <label for="sector">${esc(c.labels.sector)}</label>
    <select id="sector" name="sector" required>
      <option value="">${esc(c.sectorPlaceholder)}</option>
      <option value="marketing">${esc(S.marketing.name)}</option>
      <option value="insurance">${esc(S.insurance.name)}</option>
    </select>
  </div>
  <div class="field">
    <label for="message">${esc(c.labels.message)}</label>
    <textarea id="message" name="message" rows="6" required
      aria-describedby="hint-message"></textarea>
    <small id="hint-message">${esc(c.hints.message)}</small>
  </div>
  <div class="field check">
    <input id="consent" name="consent" type="checkbox" required>
    <label for="consent">${rich(c.labels.consent)}</label>
    <small>${esc(c.hints.consent)}
      <a href="${hrefOf(lang, "privacy")}">${esc(s.footer.privacy)}</a></small>
  </div>
  <p class="form-error" role="alert" hidden></p>
  <button class="cta" type="submit">${esc(c.labels.submit)}</button>
  </form>
  <div class="thanks" role="status" tabindex="-1" hidden>
    <h2>${esc(c.thanksH)}</h2>
    <p>${rich(c.thanksP)}</p>
  </div>
  </div>
</main>`;
}
