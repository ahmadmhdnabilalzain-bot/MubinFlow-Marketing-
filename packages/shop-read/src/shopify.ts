// A Shopify shop's whole catalogue from /products.json, paged to the
// end. Prices there carry no currency: it comes from the shop.
import { json } from "./fetcher";
import { availabilityOf, priceOf } from "./availability";
import { type Fetcher, type Product, type Variant }
  from "./types";

type Row = Record<string, unknown>;
const rows = (x: unknown): Row[] => Array.isArray(x)
  ? x.filter((r): r is Row => typeof r === "object" && r !== null) : [];

function variantsOf(p: Row): Variant[] {
  return rows(p["variants"]).map((v) => ({
    name: String(v["title"] ?? ""), price: priceOf(v["price"]),
    availability: v["available"] === true ? "in-stock" as const
      : v["available"] === false ? "out-of-stock" as const
        : availabilityOf(v["inventory_policy"]),
    sku: typeof v["sku"] === "string" && v["sku"] !== ""
      ? v["sku"] : null }));
}

/** One product row of products.json as a Product. */
export function shopifyProduct(p: Row, origin: string): Product {
  const vs = rows(p["variants"]);
  const prices = vs.map((v) => priceOf(v["price"]))
    .filter((n): n is number => n !== null);
  const was = vs.map((v) => priceOf(v["compare_at_price"]))
    .filter((n): n is number => n !== null);
  const low = prices.length > 0 ? Math.min(...prices) : null;
  const high = was.length > 0 ? Math.max(...was) : null;
  const sale = low !== null && high !== null && high > low;
  const any = vs.some((v) => v["available"] === true);
  const known = vs.some((v) => typeof v["available"] === "boolean");
  const type = typeof p["product_type"] === "string"
    && p["product_type"] !== "" ? p["product_type"] : null;
  const src = "shopify-json" as const;
  return { name: typeof p["title"] === "string" ? p["title"] : null,
    url: `${origin}/products/${String(p["handle"] ?? "")}`,
    category: type, price: sale ? high : low,
    currency: null, salePrice: sale ? low : null,
    availability: !known ? "unknown" : any ? "in-stock" : "out-of-stock",
    images: rows(p["images"]).map((i) => String(i["src"] ?? ""))
      .filter((s) => s !== ""), variants: variantsOf(p),
    sources: { name: src, price: src, availability: src, images: src,
      variants: src, ...(type !== null ? { category: src } : {}),
      ...(sale ? { salePrice: src } : {}) } };
}

export type Catalogue = { products: Product[]; capped: boolean };

/** Null when the shop has no products.json. */
export async function readShopify(f: Fetcher, origin: string):
  Promise<Catalogue | null> {
  const out: Product[] = [];
  for (let page = 1; page <= 100; page++) {
    const body = json(await f.get(
      `${origin}/products.json?limit=250&page=${page}`));
    const list = typeof body === "object" && body !== null
      ? rows((body as Row)["products"]) : null;
    if (list === null) return page === 1 ? null : { products: out,
      capped: true };
    if (list.length === 0) {
      return out.length === 0 ? null : { products: out, capped: false };
    }
    for (const r of list) out.push(shopifyProduct(r, origin));
  }
  return out.length === 0 ? null : { products: out, capped: true };
}
