// The shop's pages as plain HTML strings, in English and Arabic (Arabic
// runs right to left). The checkout page asks the buyer for name,
// mobile, emirate and address only; the card is entered on the payment
// door's own hosted page, so there is no card field here. Amounts are
// the client's own prices as they stand in the catalogue.
import { clientLine } from "../../../org/client-arabic/lines";
import type { Catalog } from "./catalog";
import {
  EMIRATES, type Cart, type Lang, type Policy, type Product,
} from "./types";

export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;" })[c] ?? c);

const WORDS = {
  en: { add: "Add to cart", total: "Total", name: "Full name",
    phone: "UAE mobile", emirate: "Emirate", address: "Delivery address",
    pay: "Pay on the secure page", refund: "Refund policy",
    delivery: "Delivery", cart: "Your cart", aed: "AED" },
  ar: { add: "أضف إلى السلة", total: "المجموع", name: "الاسم الكامل",
    phone: "رقم الجوال الإماراتي", emirate: "الإمارة",
    address: "عنوان التوصيل", pay: "ادفع في الصفحة الآمنة",
    refund: "سياسة الاسترداد", delivery: "التوصيل", cart: "سلتك",
    aed: "د.إ" },
} as const;

const EMIRATE_AR: Record<(typeof EMIRATES)[number], string> = {
  "abu-dhabi": "أبوظبي", "dubai": "دبي", "sharjah": "الشارقة",
  "ajman": "عجمان", "umm-al-quwain": "أم القيوين",
  "ras-al-khaimah": "رأس الخيمة", "fujairah": "الفجيرة",
};

/** Whole fils as the amount a buyer reads, 1250 -> 12.50. */
export function money(fils: number, lang: Lang): string {
  const v = `${Math.floor(fils / 100)}.${String(fils % 100).padStart(2, "0")}`;
  return lang === "en" ? `${WORDS.en.aed} ${v}` : `${v} ${WORDS.ar.aed}`;
}

const wrap = (lang: Lang, title: string, body: string): string =>
  `<!doctype html>\n<html lang="${lang}" `
  + `dir="${lang === "ar" ? "rtl" : "ltr"}">\n`
  + `<head><meta charset="utf-8"><title>${esc(title)}</title></head>\n`
  + `<body>\n${body}\n</body>\n</html>\n`;

export function renderProduct(p: Product, lang: Lang): string {
  const w = WORDS[lang];
  const body = `<article data-product="${esc(p.id)}">`
    + `<h1>${esc(p.name[lang])}</h1><p>${esc(p.description[lang])}</p>`
    + `<p>${money(p.price.fils, lang)}</p>`
    + `<form method="post" action="/cart/add">`
    + `<input type="hidden" name="product" value="${esc(p.id)}">`
    + `<button>${w.add}</button></form></article>`;
  return wrap(lang, p.name[lang], body);
}

export function renderCart(
  cart: Cart, catalog: Catalog, lang: Lang,
): string {
  const w = WORDS[lang];
  let total = 0;
  const rows = cart.lines.map((l) => {
    const p = catalog.products.get(l.productId);
    if (!p) return "";
    total += p.price.fils * l.qty;
    return `<li>${esc(p.name[lang])} × ${l.qty} — `
      + `${money(p.price.fils * l.qty, lang)}</li>`;
  }).join("");
  const none = cart.lines.every((l) => !catalog.products.get(l.productId));
  if (none) return wrap(lang, w.cart, `<h1>${w.cart}</h1><p>`
    + `${esc(clientLine("site-empty.cartNone")[lang])}</p>`);
  return wrap(lang, w.cart, `<h1>${w.cart}</h1><ul>${rows}</ul>`
    + `<p>${w.total}: ${money(total, lang)}</p>`);
}

export function renderCheckout(
  policy: Policy, goodsFils: number, lang: Lang,
): string {
  const w = WORDS[lang];
  const opts = EMIRATES.filter((e) => policy.delivery[e]).map((e) =>
    `<option value="${e}">${lang === "ar" ? EMIRATE_AR[e] : e} — `
    + `${w.delivery} ${money(policy.delivery[e]!.fils, lang)}</option>`);
  const field = (n: string, label: string) =>
    `<label>${label} <input name="${n}" autocomplete="${n}"></label>`;
  const body = `<h1>${w.pay}</h1><p>${w.total}: ${money(goodsFils, lang)}</p>`
    + `<form method="post" action="/checkout">`
    + field("name", w.name) + field("phone", w.phone)
    + `<label>${w.emirate} <select name="emirate">${opts.join("")}`
    + `</select></label>` + field("address", w.address)
    + `<button>${w.pay}</button></form>`
    + `<section><h2>${w.refund}</h2><p>${esc(policy.refund.text[lang])}</p>`
    + `</section>`;
  return wrap(lang, w.pay, body);
}
