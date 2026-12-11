// One product page into a Product. Sources in order: JSON-LD, then
// microdata, then Open Graph product tags, then the page text. Each
// field takes the first source that has it, and keeps the name of it.
import { parseHTML } from "linkedom";
import { availabilityOf, currencyOf, priceOf } from "./availability";
import { breadcrumbCategory, fromJsonLd, type Found } from "./jsonld";
import type { Field, Product, Source } from "./types";

const meta = (d: Document, k: string): string | null =>
  d.querySelector(`meta[property='${k}'], meta[name='${k}']`)
    ?.getAttribute("content")?.trim() || null;

function prop(scope: Element, name: string): string | null {
  const e = scope.querySelector(`[itemprop='${name}']`);
  if (e === null) return null;
  return (e.getAttribute("content") ?? e.getAttribute("href")
    ?? e.getAttribute("src") ?? e.textContent ?? "").trim() || null;
}

function fromMicrodata(d: Document): Found | null {
  const s = d.querySelector("[itemscope][itemtype*='schema.org/Product']");
  if (s === null) return null;
  const f: Found = {};
  const name = prop(s, "name");
  if (name !== null) f.name = name;
  const cat = prop(s, "category");
  if (cat !== null) f.category = cat;
  const price = priceOf(prop(s, "price"));
  if (price !== null) f.price = price;
  const cur = currencyOf(prop(s, "priceCurrency"));
  if (cur !== null) f.currency = cur;
  const av = availabilityOf(prop(s, "availability"));
  if (av !== "unknown") f.availability = av;
  const im = [...s.querySelectorAll("[itemprop='image']")].map((e) =>
    e.getAttribute("content") ?? e.getAttribute("src") ?? "")
    .filter((x) => x !== "");
  if (im.length > 0) f.images = im;
  return f;
}

function fromOpenGraph(d: Document): Found | null {
  const amount = meta(d, "product:price:amount")
    ?? meta(d, "og:price:amount");
  const title = meta(d, "og:title");
  if (amount === null && meta(d, "og:type") !== "product") return null;
  const f: Found = {};
  if (title !== null) f.name = title;
  const p = priceOf(amount);
  if (p !== null) f.price = p;
  const sale = priceOf(meta(d, "product:sale_price:amount"));
  if (sale !== null && p !== null && sale < p) f.salePrice = sale;
  const c = currencyOf(meta(d, "product:price:currency")
    ?? meta(d, "og:price:currency"));
  if (c !== null) f.currency = c;
  const a = availabilityOf(meta(d, "product:availability")
    ?? meta(d, "og:availability"));
  if (a !== "unknown") f.availability = a;
  const cat = meta(d, "product:category");
  if (cat !== null) f.category = cat;
  const im = meta(d, "og:image");
  if (im !== null) f.images = [im];
  return f;
}

const NUM = "(\\d[\\d,]*(?:\\.\\d+)?)";
const CUR = "(?:AED|Dhs?\\b\\.?|د\\.إ)";
const MONEY = new RegExp(`${CUR}\\s*${NUM}|${NUM}\\s*${CUR}`, "i");
const DIRHAM = /AED|Dhs?\b|د\.إ/i;
const out = /sold out|out of stock|currently unavailable|نفدت الكمية/i;
const pre = /pre-?order|back-?order|coming soon/i;

function fromText(d: Document): Found {
  const f: Found = {};
  const h1 = d.querySelector("h1")?.textContent?.trim();
  if (h1) f.name = h1;
  const was = d.querySelector("del, s, .was-price, .compare-price");
  const now = d.querySelector("ins, .sale-price, .now-price");
  const wp = was ? priceOf(was.textContent) : null;
  const np = now ? priceOf(now.textContent) : null;
  if (wp !== null && np !== null && np < wp) {
    f.price = wp; f.salePrice = np;
    if (DIRHAM.test(d.body?.textContent ?? "")) f.currency = "AED";
  } else {
    const box = d.querySelector("[class*='price'], [id*='price']");
    const m = (box?.textContent ?? d.body?.textContent ?? "")
      .match(MONEY);
    const v = priceOf(m?.[1] ?? m?.[2]);
    if (v !== null) { f.price = v; f.currency = "AED"; }
  }
  const t = d.body?.textContent ?? "";
  if (out.test(t)) f.availability = "out-of-stock";
  else if (pre.test(t)) f.availability = "pre-order";
  else if (/add to (cart|basket|bag)|in stock/i.test(t)) {
    f.availability = "in-stock";
  }
  return f;
}

const FIELDS: [Field, keyof Found][] = [["name", "name"],
  ["category", "category"], ["price", "price"], ["currency", "currency"],
  ["salePrice", "salePrice"], ["availability", "availability"],
  ["images", "images"], ["variants", "variants"]];

/** Reads one product page; null when it shows no product at all. */
export function readProductPage(html: string, url: string):
  Product | null {
  const { document: d } = parseHTML(html);
  const layers: [Source, Found | null][] = [["json-ld", fromJsonLd(d)],
    ["microdata", fromMicrodata(d)], ["open-graph", fromOpenGraph(d)]];
  const structured = layers.some(([, f]) => f !== null
    && (f.price !== undefined || f.availability !== undefined));
  if (!structured && d.querySelector("[class*='price'], [id*='price']")
    === null) return null;
  layers.push(["page-text", fromText(d)]);
  const p: Product = { name: null, url, category: null, price: null,
    currency: null, salePrice: null, availability: "unknown",
    images: [], variants: [], sources: {} };
  const rec = p as unknown as Record<string, unknown>;
  for (const [field, key] of FIELDS) {
    for (const [src, f] of layers) {
      const v = f?.[key];
      if (v === undefined) continue;
      rec[field] = v;
      p.sources[field] = src;
      break;
    }
  }
  if (p.category === null) {
    const c = breadcrumbCategory(d);
    if (c !== null) { p.category = c; p.sources.category = "json-ld"; }
  }
  return p;
}

export { meta as metaOf };
