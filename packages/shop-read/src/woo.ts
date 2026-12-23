// A WooCommerce shop's catalogue from its public Store API, paged to
// the end (100 a page).
import { json } from "./fetcher";
import type { Catalogue } from "./shopify";
import type { Fetcher, Product } from "./types";

type Row = Record<string, unknown>;
const isRow = (r: unknown): r is Row => typeof r === "object"
  && r !== null && !Array.isArray(r);
const rows = (x: unknown): Row[] => Array.isArray(x) ? x.filter(isRow) : [];

/** Store API prices are strings of minor units ("12900" = 129.00). */
function money(v: unknown, minor: number): number | null {
  if (typeof v !== "string" && typeof v !== "number") return null;
  const n = Number(v);
  return Number.isFinite(n) && String(v) !== ""
    ? n / Math.pow(10, minor) : null;
}

export function wooProduct(p: Row): Product {
  const pr = isRow(p["prices"]) ? p["prices"] : {};
  const minor = Number(pr["currency_minor_unit"] ?? 2);
  const reg = money(pr["regular_price"], minor);
  const now = money(pr["price"], minor);
  const sale = p["on_sale"] === true && reg !== null && now !== null
    && now < reg;
  const stock = p["is_on_backorder"] === true ? "pre-order" as const
    : p["is_in_stock"] === true ? "in-stock" as const
      : p["is_in_stock"] === false ? "out-of-stock" as const
        : "unknown" as const;
  const cats = rows(p["categories"]);
  const cat = typeof cats[0]?.["name"] === "string" ? cats[0]["name"]
    : null;
  const w = "woocommerce-api" as const;
  const cur = typeof pr["currency_code"] === "string"
    ? pr["currency_code"] : null;
  return { name: typeof p["name"] === "string" ? p["name"] : null,
    url: String(p["permalink"] ?? ""), category: cat,
    price: sale ? reg : (now ?? reg), currency: cur,
    salePrice: sale ? now : null, availability: stock,
    images: rows(p["images"]).map((i) => String(i["src"] ?? ""))
      .filter((s) => s !== ""),
    variants: rows(p["variations"]).map((v) => ({
      name: rows(v["attributes"]).map((a) => String(a["value"] ?? ""))
        .join(" / "), price: null, availability: stock,
      sku: null })),
    sources: { name: w, price: w, availability: w, images: w,
      variants: w, ...(cat !== null ? { category: w } : {}),
      ...(cur !== null ? { currency: w } : {}),
      ...(sale ? { salePrice: w } : {}) } };
}

/** Null when the shop has no Store API. */
export async function readWoo(f: Fetcher, origin: string):
  Promise<Catalogue | null> {
  const out: Product[] = [];
  for (let page = 1; page <= 100; page++) {
    const body = json(await f.get(`${origin}/wp-json/wc/store/v1/products`
      + `?per_page=100&page=${page}`));
    if (!Array.isArray(body)) return page === 1 ? null
      : { products: out, capped: true };
    if (body.length === 0) {
      return out.length === 0 ? null : { products: out, capped: false };
    }
    for (const r of rows(body)) out.push(wooProduct(r));
  }
  return out.length === 0 ? null : { products: out, capped: true };
}
