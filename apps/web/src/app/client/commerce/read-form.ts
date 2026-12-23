// The settings form's fields as the host's settings shape. Money is typed
// in AED and kept in whole fils; a part left empty is left out.
import type { CommerceSettings } from "../../../server/commerce-node";

export const EMIRATE_IDS = ["abu-dhabi", "dubai", "sharjah", "ajman",
  "umm-al-quwain", "ras-al-khaimah", "fujairah"] as const;
/** A row for every product, and three empty ones to add to. */
export const rowsFor = (had: number) => Math.min(had + 3, 100);
/** Monday to Friday first, as the UAE week runs. */
export const DAY_IDS = ["1", "2", "3", "4", "5", "6", "0"] as const;

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const fils = (v: string) => Math.round(Number(v) * 100);

type Had = { booking?: CommerceSettings["booking"];
  shop?: CommerceSettings["shop"] };

/** The two windows the form shows, then any it does not. */
function windows(f: FormData, d: string, had: Had) {
  const shown = ["", "b"].map((x) =>
    ({ from: text(f, `from${d}${x}`), to: text(f, `to${d}${x}`) }))
    .filter((w) => w.from || w.to);
  return [...shown, ...(had.booking?.open[d]?.slice(2) ?? [])];
}

function booking(f: FormData, had: Had): CommerceSettings["booking"] {
  const en = text(f, "serviceEn"), ar = text(f, "serviceAr");
  if (!en && !ar) return undefined;
  const open = Object.fromEntries(DAY_IDS
    .map((d) => [d, windows(f, d, had)] as const)
    .filter(([, w]) => w.length > 0));
  return { service: { en, ar }, open,
    bufferMin: had.booking?.bufferMin ?? 0,
    closed: text(f, "closed").split(/[\s,]+/).filter(Boolean),
    durationMin: Number(text(f, "minutes")) };
}

/** A new product's id is random: none before it, in this shop or in a
 * past order, has had it. */
const newId = () =>
  `item-${globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;

/** The row's own id, unless the row now holds another product (both of
 * its names changed): then it is a new one. */
function idOf(had: Had, id: string, en: string, ar: string) {
  const was = had.shop?.products.find((p) => p.id === id);
  if (!id || (was && was.name.en !== en && was.name.ar !== ar)) {
    return newId();
  }
  return id;
}

function shop(f: FormData, had: Had): CommerceSettings["shop"] {
  const products = Array.from({ length: 100 }, (_, i) => i)
    .filter((i) => text(f, `en${i}`)).map((i) => ({
      id: idOf(had, text(f, `id${i}`), text(f, `en${i}`), text(f, `ar${i}`)),
      name: { en: text(f, `en${i}`), ar: text(f, `ar${i}`) },
      priceFils: fils(text(f, `price${i}`)),
      stock: Number(text(f, `stock${i}`)) }));
  if (products.length === 0) return undefined;
  const delivery = Object.fromEntries(EMIRATE_IDS
    .filter((e) => text(f, `fee-${e}`))
    .map((e) => [e, fils(text(f, `fee-${e}`))]));
  const account = had.shop?.account;
  return { seller: text(f, "seller"), products, delivery,
    // the client's own answer: unanswered, the save is refused
    vat: text(f, "vat") as "included" | "none",
    ...(account ? { account } : {}),
    returns: { en: text(f, "refundEn"), ar: text(f, "refundAr"),
      windowDays: Number(text(f, "refundDays")) } };
}

export function settingsOf(f: FormData, had: Had = {}) {
  const b = booking(f, had), s = shop(f, had);
  return { ...(b ? { booking: b } : {}), ...(s ? { shop: s } : {}) };
}
