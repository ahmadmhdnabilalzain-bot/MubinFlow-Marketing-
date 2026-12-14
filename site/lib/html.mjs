export const esc = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

export const PATHS = { home: "", services: "services/",
  how: "how-it-works/", about: "about/", contact: "contact/",
  terms: "terms/", privacy: "privacy/" };

/** The URL of a page in a language, relative to the site root. */
export const url = (lang, page) => `/${lang}/${PATHS[page]}`;

export const SIGN_UP = process.env.SIGN_UP_URL ?? "/sign-up";
export const SIGN_IN = process.env.SIGN_IN_URL ?? "/sign-in";
export const FAMILY = "https://mubinflow.ae";

export const arrow = '<span class="arrow" aria-hidden="true">→</span>';

/** A price, its unit and the VAT beside it. Figures stay left to right. */
export function money(pr, per, vat) {
  const plus = pr.startsWith("+");
  const fig = plus ? pr : `AED ${pr}`;
  const tail = plus ? esc(per) : `${esc(per)} · ${esc(vat)}`;
  return `<div class="price"><bdi class="num">${fig}</bdi>`
    + `<small>${tail}</small></div>`;
}

export const list = (items) => items.length === 0 ? ""
  : `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
