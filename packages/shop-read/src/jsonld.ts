// Product facts from schema.org JSON-LD: Product, ProductGroup and
// their Offers. Pure: takes a parsed document.
import { availabilityOf, currencyOf, priceOf } from "./availability";
import type { Availability, Variant } from "./types";

export type Found = {
  name?: string; category?: string; price?: number; currency?: string;
  salePrice?: number; availability?: Availability; images?: string[];
  variants?: Variant[];
};

type Node = Record<string, unknown>;
const isNode = (x: unknown): x is Node =>
  typeof x === "object" && x !== null && !Array.isArray(x);
const list = (x: unknown): unknown[] => x === undefined || x === null
  ? [] : Array.isArray(x) ? x : [x];

/** Every object in every JSON-LD script, @graph flattened. */
export function jsonLdNodes(doc: Document): Node[] {
  const out: Node[] = [];
  const walk = (x: unknown) => {
    for (const n of list(x)) {
      if (!isNode(n)) continue;
      out.push(n);
      walk(n["@graph"]);
    }
  };
  for (const s of doc.querySelectorAll("script[type='application/ld+json']")) {
    try { walk(JSON.parse(s.textContent ?? "")); } catch { /* skip */ }
  }
  return out;
}

const typed = (n: Node, t: string) => list(n["@type"]).some((x) =>
  typeof x === "string" && x.toLowerCase() === t.toLowerCase());

function offerOf(o: Node): { price?: number; list?: number;
  currency?: string; availability?: Availability } {
  const out: ReturnType<typeof offerOf> = {};
  const specs = list(o["priceSpecification"]).filter(isNode);
  const strike = specs.find((s) => /list|strike|msrp/i.test(
    String(s["priceType"] ?? "")));
  const p = priceOf(o["price"] ?? o["lowPrice"]
    ?? specs.find((s) => s !== strike)?.["price"]);
  if (p !== null) out.price = p;
  const l = strike ? priceOf(strike["price"]) : null;
  if (l !== null && p !== null && l > p) out.list = l;
  const c = currencyOf(o["priceCurrency"]
    ?? specs.find(isNode)?.["priceCurrency"]);
  if (c !== null) out.currency = c;
  const a = availabilityOf(o["availability"]);
  if (a !== "unknown") out.availability = a;
  return out;
}

function images(n: Node): string[] {
  return list(n["image"]).map((i) => isNode(i)
    ? String(i["url"] ?? "") : String(i)).filter((s) => s !== "");
}

function variantOf(n: Node, base: string): Variant {
  const o = offerOf(list(n["offers"]).filter(isNode)[0] ?? {});
  return { name: String(n["name"] ?? base), price: o.price ?? null,
    availability: o.availability ?? "unknown",
    sku: n["sku"] === undefined ? null : String(n["sku"]) };
}

function stock(vs: Variant[]): Availability | undefined {
  const known = vs.map((v) => v.availability).filter((a) => a !== "unknown");
  if (known.length === 0) return undefined;
  return known.includes("in-stock") ? "in-stock"
    : known.includes("pre-order") ? "pre-order" : "out-of-stock";
}

/** The first Product (or ProductGroup) of the page, as facts. */
export function fromJsonLd(doc: Document): Found | null {
  const p = jsonLdNodes(doc).find((n) => typed(n, "Product")
    || typed(n, "ProductGroup"));
  if (p === undefined) return null;
  const f: Found = {};
  if (typeof p["name"] === "string") f.name = p["name"];
  if (typeof p["category"] === "string") f.category = p["category"];
  const offers = list(p["offers"]).filter(isNode)
    .flatMap((o) => list(o["offers"]).length > 0
      ? list(o["offers"]).filter(isNode) : [o]);
  const base = offers.map(offerOf);
  const first = base[0];
  if (first?.price !== undefined) {
    f.price = first.list ?? first.price;
    if (first.list !== undefined) f.salePrice = first.price;
  }
  if (first?.currency !== undefined) f.currency = first.currency;
  const parts = list(p["hasVariant"]).filter(isNode);
  const vs = parts.length > 0 ? parts.map((v) => variantOf(v,
    String(p["name"] ?? ""))) : offers.length > 1
    ? offers.map((o) => variantOf({ ...o, offers: o }, String(o["name"]
      ?? o["sku"] ?? ""))) : [];
  if (vs.length > 0) f.variants = vs;
  const a = stock(vs) ?? first?.availability;
  if (a !== undefined) f.availability = a;
  const im = images(p);
  if (im.length > 0) f.images = im;
  return f;
}

/** The profile links the page's JSON-LD names under `sameAs`. */
export function sameAs(doc: Document): string[] {
  return jsonLdNodes(doc).flatMap((n) => list(n["sameAs"]))
    .filter((x): x is string => typeof x === "string");
}

/** The category from a BreadcrumbList: the step before the product. */
export function breadcrumbCategory(doc: Document): string | null {
  const b = jsonLdNodes(doc).find((n) => typed(n, "BreadcrumbList"));
  if (b === undefined) return null;
  const items = list(b["itemListElement"]).filter(isNode)
    .sort((x, y) => Number(x["position"] ?? 0) - Number(y["position"] ?? 0));
  const step = items[items.length - 2];
  const item = step?.["item"];
  const name = step?.["name"] ?? (isNode(item) ? item["name"] : undefined);
  return typeof name === "string" ? name : null;
}
