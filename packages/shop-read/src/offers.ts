// Offers the shop shows: sale prices, banners, coupons, free-delivery
// lines. Each carries the page it was seen on.
import { parseHTML } from "linkedom";
import type { Offer, Product } from "./types";

const BANNER = "[class*='announce'], [id*='announce'], [class*='promo'], "
  + "[class*='banner'], [class*='ribbon'], [class*='topbar'], "
  + "[class*='marquee'], [role='alert']";
const DEAL = new RegExp("\\b(\\d{1,2}\\s?%\\s?off|up to \\d{1,2}\\s?%"
  + "|sale\\b|save\\s+(aed\\s?)?\\d+|buy \\d get \\d|flash|clearance"
  + "|ramadan|white friday|eid)", "i");
const COUPON = new RegExp("\\b(?:use|enter|apply)?\\s*(?:promo\\s*)?"
  + "(?:code|coupon)\\s*[:\\-]?\\s*[\"“']?([A-Z0-9]{4,16})[\"”']?");
const FREE = /free\s+(?:delivery|shipping)[^.!\n<]{0,70}/i;

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/** Banner, coupon and free-delivery lines of one page. */
export function pageOffers(html: string, page: string): Offer[] {
  const { document: d } = parseHTML(html);
  const out: Offer[] = [];
  const seen = new Set<string>();
  const add = (kind: Offer["kind"], text: string) => {
    const t = clean(text).slice(0, 160);
    if (t === "" || seen.has(`${kind}|${t}`)) return;
    seen.add(`${kind}|${t}`);
    out.push({ kind, text: t, page });
  };
  for (const b of d.querySelectorAll(BANNER)) {
    const t = clean(b.textContent ?? "");
    if (t.length > 0 && t.length <= 200 && DEAL.test(t)) add("banner", t);
  }
  const body = clean(d.body?.textContent ?? "");
  const c = body.match(COUPON);
  if (c?.[1] !== undefined && /\d|[A-Z]{4,}/.test(c[1])) {
    add("coupon", c[0]);
  }
  const fr = body.match(FREE);
  if (fr !== null) add("free-delivery", fr[0]);
  return out;
}

/** One offer line per product that is on sale. */
export function saleOffers(products: Product[]): Offer[] {
  return products.filter((p) => p.salePrice !== null && p.price !== null)
    .map((p) => {
      const off = Math.round((1 - (p.salePrice as number)
        / (p.price as number)) * 100);
      const cur = p.currency ?? "";
      return { kind: "sale-price" as const, page: p.url,
        text: `${p.name ?? p.url}: ${cur} ${p.price} now `
          + `${p.salePrice} (${off}% off)`.replace("  ", " ") };
    });
}

/** The same offer text is kept once; the first page that showed it. */
export function dedupe(offers: Offer[]): Offer[] {
  const seen = new Set<string>();
  return offers.filter((o) => {
    const k = `${o.kind}|${o.text}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
