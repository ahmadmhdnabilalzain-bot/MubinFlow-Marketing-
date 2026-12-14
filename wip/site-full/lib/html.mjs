export const esc = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

export const PATHS = { home: "", services: "services/",
  how: "how-it-works/", about: "about/", contact: "contact/",
  terms: "terms/", privacy: "privacy/" };

/** The URL of a page in a language, relative to the site root. */
export const url = (lang, page) => `/${lang}/${PATHS[page]}`;

export const SIGN_UP = "/sign-up";
export const SIGN_IN = "/sign-in";
export const FAMILY = "https://mubinflow.ae";

export const arrow = '<span class="arrow" aria-hidden="true">→</span>';

/** A price with its unit. The figure stays left to right. */
export function money(pr, per) {
  const fig = pr.startsWith("+") ? pr
    : `<bdi class="num">AED ${pr}</bdi>`;
  const fix = pr.startsWith("+") ? `<bdi class="num">${pr}</bdi>` : fig;
  return `<div class="price">${fix}<small>${esc(per)}</small></div>`;
}

export const list = (items) => items.length === 0 ? ""
  : `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
