export const esc = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

export const PATHS = { home: "", services: "services/",
  how: "how-it-works/", about: "about/", contact: "contact/",
  terms: "terms/", privacy: "privacy/" };

/** The URL of a page in a language, relative to the site root. */
export const url = (lang, page) => `/${lang}/${PATHS[page]}`;

const env = process.env;
export const SIGN_UP = env.SIGN_UP_URL ?? "/sign-up";
export const SIGN_IN = env.SIGN_IN_URL ?? "/sign-in";
export const FAMILY = "https://mubinflow.ae";
/** The mubinflow.ae contact form, one setting for both languages. */
export const contactUrl = (lang) => env.CONTACT_URL
  ?? `${FAMILY}${lang === "ar" ? "/ar/" : "/"}#contact`;
export const SITE = (env.SITE_URL ?? "").replace(/\/$/, "");
export const PRODUCTION = env.PRODUCTION === "1";
export const INDEXABLE = env.INDEXABLE === "1";

export const arrow = '<span class="arrow" aria-hidden="true">→</span>';

/** Text for a page. Kept as one function so a language rule can be
 * added in one place. */
export const tx = (c, s) => esc(s);

/** The figure of a price. Arabic prose says "1,500 درهم". */
export function fig(c, pr) {
  if (pr.startsWith("+")) return `<bdi class="num">${esc(pr)}</bdi>`;
  return c.lang === "ar"
    ? `<bdi class="num">${pr}</bdi> درهم`
    : `<bdi class="num">AED ${pr}</bdi>`;
}

/** The unit of a price: "a month", "once", "a year". */
export const unit = (c, pr, per) => esc(per);

export const list = (c, items) => items.length === 0 ? ""
  : `<ul>${items.map((i) => `<li>${tx(c, i)}</li>`).join("")}</ul>`;
