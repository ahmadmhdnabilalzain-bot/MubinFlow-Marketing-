// The shop's pages as plain HTML strings, in English and Arabic (Arabic
// runs right to left). The checkout page asks the buyer for name,
// mobile, emirate and address only; the card is entered on the payment
// door's own hosted page, so there is no card field here. Amounts are
// the client's own prices as they stand in the catalogue.
import { clientLine, shownLang } from "../../../org/client-arabic/lines";
import type { Catalog } from "./catalog";
import {
  EMIRATES, type Cart, type Lang, type Policy, type Product,
} from "./types";

export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;" })[c] ?? c);

const KEYS = ["add", "total", "name", "phone", "emirate", "address",
  "pay", "refund", "delivery", "cart", "aed"] as const;
const wordsOf = (l: Lang): Record<typeof KEYS[number], string> =>
  Object.fromEntries(KEYS.map((k) =>
    [k, clientLine(`site-shop.${k}`)[l]])) as Record<typeof KEYS[number],
    string>;
const WORDS = { en: wordsOf("en"), ar: wordsOf("ar") };

// the page words read Arabic only once the group is gated (4me); the
// page's lang and dir say what the words really are
const GROUP = "site-shop.add";
const shown = (lang: Lang): Lang => shownLang(lang, GROUP);
/** The client's own text in the language they wrote it, marked when the
 * page words are English so a screen reader and the layout follow it. */
const own = (lang: Lang, page: Lang, html: string): string =>
  lang === page ? html
    : `<span lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">${html}`
      + "</span>";

const emirateName = (e: (typeof EMIRATES)[number], l: Lang): string =>
  clientLine(`site-shop.${e}`)[l];

/** Whole fils as the amount a buyer reads, 1250 -> 12.50. */
export function money(fils: number, asked: Lang): string {
  const lang = shown(asked);
  const v = `${Math.floor(fils / 100)}.${String(fils % 100).padStart(2, "0")}`;
  return lang === "en" ? `${WORDS.en.aed} ${v}` : `${v} ${WORDS.ar.aed}`;
}

const wrap = (lang: Lang, title: string, body: string): string =>
  `<!doctype html>\n<html lang="${lang}" `
  + `dir="${lang === "ar" ? "rtl" : "ltr"}">\n`
  + `<head><meta charset="utf-8"><title>${esc(title)}</title></head>\n`
  + `<body>\n${body}\n</body>\n</html>\n`;

export function renderProduct(p: Product, asked: Lang): string {
  const lang = shown(asked), w = WORDS[lang];
  const body = `<article data-product="${esc(p.id)}">`
    + `<h1>${own(asked, lang, esc(p.name[asked]))}</h1>`
    + `<p>${own(asked, lang, esc(p.description[asked]))}</p>`
    + `<p>${money(p.price.fils, lang)}</p>`
    + `<form method="post" action="/cart/add">`
    + `<input type="hidden" name="product" value="${esc(p.id)}">`
    + `<button>${w.add}</button></form></article>`;
  return wrap(lang, p.name[asked], body);
}

export function renderCart(
  cart: Cart, catalog: Catalog, asked: Lang,
): string {
  const lang = shown(asked), w = WORDS[lang];
  let total = 0;
  const rows = cart.lines.map((l) => {
    const p = catalog.products.get(l.productId);
    if (!p) return "";
    total += p.price.fils * l.qty;
    return `<li>${own(asked, lang, esc(p.name[asked]))} × ${l.qty} — `
      + `${money(p.price.fils * l.qty, lang)}</li>`;
  }).join("");
  const none = cart.lines.every((l) => !catalog.products.get(l.productId));
  if (none) return wrap(lang, w.cart, `<h1>${w.cart}</h1><p>`
    + `${esc(clientLine("site-empty.cartNone")[lang])}</p>`);
  return wrap(lang, w.cart, `<h1>${w.cart}</h1><ul>${rows}</ul>`
    + `<p>${w.total}: ${money(total, lang)}</p>`);
}

export function renderCheckout(
  policy: Policy, goodsFils: number, asked: Lang,
): string {
  const lang = shown(asked), w = WORDS[lang];
  const opts = EMIRATES.filter((e) => policy.delivery[e]).map((e) =>
    `<option value="${e}">${emirateName(e, lang)} — `
    + `${w.delivery} ${money(policy.delivery[e]!.fils, lang)}</option>`);
  const field = (n: string, label: string) =>
    `<label>${label} <input name="${n}" autocomplete="${n}"></label>`;
  const body = `<h1>${w.pay}</h1><p>${w.total}: ${money(goodsFils, lang)}</p>`
    + `<form method="post" action="/checkout">`
    + field("name", w.name) + field("phone", w.phone)
    + `<label>${w.emirate} <select name="emirate">${opts.join("")}`
    + `</select></label>` + field("address", w.address)
    + `<button>${w.pay}</button></form>`
    + `<section><h2>${w.refund}</h2><p>${own(asked, lang,
      esc(policy.refund.text[asked]))}</p>`
    + `</section>`;
  return wrap(lang, w.pay, body);
}
