// The public pages of a client's booking and shop, as plain HTML in the
// visitor's language. No script, no card field, nothing of ours.
import { esc, money, type Lang } from "@payroll/marketing-site-shop";
import { when } from "@payroll/marketing-site-booking";
import { clientLine, shownLang } from "../../../org/client-arabic/lines";
import { TRAP } from "./commerce-trap";
import { styleOf, type Look } from "./commerce-look";
import type { Saved } from "./commerce-settings";

export type Ctx = { lang: Lang; nonce: string; base: string;
  look: Look };

export const langFor = (asked: string | null): Lang =>
  asked === "ar" ? shownLang("ar", "commerce.back") : "en";

export const say = (c: Ctx, id: string, v = {}): string =>
  clientLine(id.includes(".") ? id : `commerce.${id}`, v)[c.lang];
const t = (c: Ctx, id: string, v = {}) => esc(say(c, id, v));

export function page(c: Ctx, title: string, body: string,
  status = 200): Response {
  const html = `<!doctype html><html lang="${c.lang}" dir="${
    c.lang === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>${esc(title)}</title><style nonce="${esc(c.nonce)}">${
      styleOf(c.look)}</style></head><body><header><p class="brand">${
      esc(c.look.name)}</p></header><main><h1>${esc(title)}</h1>${body}`
    + `</main></body></html>`;
  return new Response(html, { status, headers: {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store" } });
}

export const note = (c: Ctx, title: string, key: string, back: string,
  status = 200): Response => page(c, title, `<p role="${
  status < 400 ? "status" : "alert"}">${t(c, key)}</p>`
  + `<p><a href="${esc(back)}">${t(c, "back")}</a></p>`, status);

const form = (action: string, c: Ctx, inner: string) =>
  `<form method="post" action="${esc(action)}">${inner}`
  + `<input type="hidden" name="lang" value="${c.lang}">`
  + `<input class="trap" name="${TRAP}" tabindex="-1" autocomplete="off"`
  + ` aria-hidden="true"></form>`;

const input = (c: Ctx, name: string, key: string, more = "required") =>
  `<label>${t(c, key)}<input name="${name}" autocomplete="${name}" `
  + `${more}></label>`;

export function slotsPage(c: Ctx, s: Saved, action: string,
  slots: { start: number; end: number }[], moving: boolean): Response {
  const service = s.booking!.service[c.lang];
  if (slots.length === 0) {
    return page(c, service, `<p>${t(c, "noTimes")}</p>`);
  }
  const radios = slots.map((x, i) => `<label class="slot"><input `
    + `type="radio" `
    + `name="start" value="${x.start}"${i ? "" : " required"}> ${
      `<bdi>${esc(when(x, c.lang))}</bdi>`}</label>`).join("");
  const who = moving ? "" : input(c, "name", "nameLabel")
    + input(c, "contact", "contact");
  const pay = moving ? "" : `<p>${t(c, "payArrival")}</p>`;
  return page(c, service, form(action, c, `${pay}<fieldset><legend>${
    t(c, "free")}</legend>${radios}</fieldset>${who}<button>${
    t(c, moving ? "move" : "take")}</button>`));
}

export const cancelPage = (c: Ctx, action: string,
  b: { start: number; end: number }): Response =>
  page(c, say(c, "cancelAsk"), `<p><bdi>${esc(when(b, c.lang))}</bdi></p>`
    + form(action, c, `<button>${t(c, "cancelYes")}</button>`));

export const confirmPage = (c: Ctx, action: string): Response =>
  page(c, say(c, "confirmAsk"),
    form(action, c, `<button>${t(c, "confirmYes")}</button>`));

export function shopPage(c: Ctx, s: Saved, a: { action: string;
  order: string; online: boolean; add: string | null;
  left: Map<string, { stock: number }> }): Response {
  const shop = s.shop!;
  const goods = shop.products.map((p) => {
    const stock = a.left.get(p.id)?.stock ?? 0;
    return `<label class="${stock ? "" : "sold"}"><strong>${
      esc(p.name[c.lang])}</strong><br>${
      money(p.priceFils, c.lang)}<br>${stock
      ? `${t(c, "quantity")}<input type="number" name="qty_${p.id}" min="0"`
        + ` max="${Math.min(stock, 99)}" value="${a.add === p.id ? 1 : 0}">`
      : t(c, "soldOut")}</label>`;
  }).join("");
  const emirates = Object.entries(shop.delivery).map(([e, fils]) =>
    `<option value="${e}">${t(c, `site-shop.${e}`)} — ${
      t(c, "site-shop.delivery")} ${money(fils, c.lang)}</option>`);
  const pay = a.online ? "" : `<p>${t(c, "payDelivery")}</p>`;
  return page(c, say(c, "shopTitle"), form(a.action, c,
    `<input type="hidden" name="order" value="${a.order}">`
    + `<p>${t(c, shop.vat === "included" ? "vatIncluded" : "vatNone")}</p>`
    + `<div class="goods">${goods}</div>`
    + input(c, "name", "nameLabel")
    + input(c, "phone", "site-shop.phone", `required inputmode="tel"`)
    + input(c, "email", "email", `type="email"`)
    + `<label>${t(c, "site-shop.emirate")}<select name="emirate">${
      emirates.join("")}</select></label>`
    + input(c, "address", "site-shop.address")
    + `${pay}<button>${t(c, "order")}</button>`)
    + `<h2>${t(c, "site-shop.refund")}</h2><p>${
      esc(shop.returns[c.lang])}</p>`);
}
