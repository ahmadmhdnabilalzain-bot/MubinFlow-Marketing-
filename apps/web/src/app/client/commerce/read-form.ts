// The settings form's fields as the host's settings shape. Money is typed
// in AED and kept in whole fils; a part left empty is left out.
import type { CommerceSettings } from "../../../server/commerce-node";

export const EMIRATE_IDS = ["abu-dhabi", "dubai", "sharjah", "ajman",
  "umm-al-quwain", "ras-al-khaimah", "fujairah"] as const;
export const PRODUCT_ROWS = 6;
/** Monday to Friday first, as the UAE week runs. */
export const DAY_IDS = ["1", "2", "3", "4", "5", "6", "0"] as const;

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const fils = (v: string) => Math.round(Number(v) * 100);

function booking(f: FormData): CommerceSettings["booking"] {
  const en = text(f, "serviceEn"), ar = text(f, "serviceAr");
  if (!en && !ar) return undefined;
  const open: Record<string, { from: string; to: string }[]> = {};
  for (const d of DAY_IDS) {
    const from = text(f, `from${d}`), to = text(f, `to${d}`);
    if (from || to) open[d] = [{ from, to }];
  }
  return { service: { en, ar }, open, bufferMin: 0,
    closed: text(f, "closed").split(/[\s,]+/).filter(Boolean),
    durationMin: Number(text(f, "minutes")) };
}

function shop(f: FormData, account?: string): CommerceSettings["shop"] {
  const products = Array.from({ length: PRODUCT_ROWS }, (_, i) => i)
    .filter((i) => text(f, `en${i}`)).map((i) => ({
      id: text(f, `id${i}`) || `item-${i + 1}`,
      name: { en: text(f, `en${i}`), ar: text(f, `ar${i}`) },
      priceFils: fils(text(f, `price${i}`)),
      stock: Number(text(f, `stock${i}`)) }));
  if (products.length === 0) return undefined;
  const delivery = Object.fromEntries(EMIRATE_IDS
    .filter((e) => text(f, `fee-${e}`))
    .map((e) => [e, fils(text(f, `fee-${e}`))]));
  return { seller: text(f, "seller"), products, delivery,
    ...(account ? { account } : {}),
    returns: { en: text(f, "refundEn"), ar: text(f, "refundAr"),
      windowDays: Number(text(f, "refundDays")) } };
}

export function settingsOf(f: FormData, account?: string) {
  const b = booking(f), s = shop(f, account);
  return { ...(b ? { booking: b } : {}), ...(s ? { shop: s } : {}) };
}
