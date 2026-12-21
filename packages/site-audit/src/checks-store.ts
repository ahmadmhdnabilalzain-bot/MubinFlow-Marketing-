// Product markup and price checks for online stores (skills/
// seo-specialist/playbooks/store-seo.md). The price in the markup must
// be the price on the page. Prices are the client's own public figures,
// shown as evidence only; the check never says what a price should be.
import type { Bag } from "./rules";
import type { Facts } from "./types";

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === "object"
  && x !== null && !Array.isArray(x);

function walk(x: unknown, out: Obj[]): void {
  if (Array.isArray(x)) x.forEach((i) => walk(i, out));
  else if (isObj(x)) { out.push(x); walk(x["@graph"], out); }
}

function parse(s: string): unknown {
  try { return JSON.parse(s); } catch { return null; }
}

const types = (o: Obj) => [o["@type"]].flat().map(String);

function products(p: Facts): Obj[] {
  const all: Obj[] = [];
  p.jsonLd.forEach((j) => walk(parse(j), all));
  return all.filter((o) => types(o).includes("Product"));
}

function offersOf(o: Obj): Obj[] {
  const all: Obj[] = [];
  walk(o["offers"], all);
  return all;
}

function priceOf(o: Obj): number | null {
  const spec = isObj(o["priceSpecification"]) ? o["priceSpecification"]
    : {};
  const v = o["price"] ?? o["lowPrice"] ?? spec["price"];
  const n = typeof v === "string" ? Number(v.replace(/,/g, "")) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

const missing = (o: Obj): string[] => [
  ...(priceOf(o) === null ? ["price"] : []),
  ...(typeof o["priceCurrency"] === "string" ? [] : ["priceCurrency"]),
  ...(typeof o["availability"] === "string" ? [] : ["availability"])];

function offerChecks(bag: Bag, p: Facts, prod: Obj): void {
  const url = p.finalUrl;
  const offers = offersOf(prod);
  if (offers.length === 0) return void bag.add("store-offer-incomplete",
    { url, element: "Product.offers", value: "no offer" });
  for (const o of offers) {
    const miss = missing(o);
    if (miss.length > 0) bag.add("store-offer-incomplete", { url,
      element: "Product.offers", value: `missing ${miss.join(", ")}` });
    const cur = o["priceCurrency"];
    if (typeof cur === "string" && cur.toUpperCase() !== "AED") bag.add(
      "store-currency-not-aed", { url, element: "Offer.priceCurrency",
        value: cur });
    const n = priceOf(o);
    if (n !== null && p.extras.prices.length > 0
      && !p.extras.prices.includes(n)) bag.add("store-price-mismatch", {
      url, element: "Offer.price",
      value: `markup ${n}, page ${p.extras.prices.join(" or ")}` });
  }
}

/** Store checks for one page. */
export function storeChecks(bag: Bag, p: Facts): void {
  const found = products(p);
  const shopPage = p.extras.buy && p.extras.prices.length > 0;
  if (found.length === 0) {
    if (shopPage) bag.add("store-no-product-schema", { url: p.finalUrl,
      element: "script[type=application/ld+json]" });
    return;
  }
  found.forEach((prod) => offerChecks(bag, p, prod));
}
