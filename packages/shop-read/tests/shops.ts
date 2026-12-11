// Three invented shops served from this machine: no live web. All
// are "Nursery Nook" style stand-ins; nothing here is a real shop.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export type Shop = { base: string; hits: string[]; close: () => void };
type Handler = (p: string, base: string) => [number, string, string]
  | null;

export async function serve(h: Handler): Promise<Shop> {
  const hits: string[] = [];
  const server: Server = createServer((req, res) => {
    const p = req.url ?? "/";
    hits.push(p);
    const base = `http://127.0.0.1:${(server.address() as AddressInfo)
      .port}`;
    const [s, t, b] = h(p, base) ?? [404, "text/plain", "not found"];
    res.writeHead(s, { "content-type": t });
    res.end(b);
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { base, hits, close: () => { server.closeAllConnections();
    server.close(); } };
}

export const html = (body: string, head = "") => [200, "text/html",
  `<!doctype html><html><head><title>Nursery Nook</title>${head}</head>`
  + `<body>${body}</body></html>`] as [number, string, string];

const chrome = (extra = "") => `
<div class="announcement-bar">Free delivery across Dubai on orders over
 AED 500. Use code NEST10 for 10% off your first cot.</div>
<header><a href="https://www.instagram.com/nurserynook.ae/">IG</a>
</header><main>${extra}</main>
<footer><a href="https://www.tiktok.com/@nurserynook">TikTok</a>
<a href="https://wa.me/971500000000">WhatsApp</a>
<a href="https://www.facebook.com/sharer/sharer.php?u=x">share</a>
<a href="https://www.facebook.com/nurserynook">Facebook</a></footer>`;

export const home = (extra = "", head = "") => html(chrome(extra), head
  + `<script type="application/ld+json">{"@context":"https://schema.org",`
  + `"@type":"Organization","name":"Nursery Nook","sameAs":`
  + `["https://www.youtube.com/@nurserynook","https://x.com/nurserynook"]}`
  + "</script>");

export function shopifyShop(): Promise<Shop> {
  const prod = (id: number, title: string, type: string, vs: object[]) =>
    ({ id, title, handle: title.toLowerCase().replace(/ /g, "-"),
      product_type: type, variants: vs,
      images: [{ src: `https://cdn.example/${id}.jpg` }] });
  const pages: Record<string, object[]> = {
    "1": [prod(1, "Haven Oak Cot", "Cots", [
      { title: "White", price: "899.00", compare_at_price: "1199.00",
        available: true, sku: "HC-W" },
      { title: "Natural", price: "899.00", compare_at_price: "1199.00",
        available: false, sku: "HC-N" }]),
    prod(2, "Cloud Changing Table", "Changing Tables", [
      { title: "Default", price: "650.00", compare_at_price: null,
        available: false, sku: "CT-1" }])],
    "2": [prod(3, "Gift Card", "Gift Cards", [
      { title: "Any", available: true, sku: "GC" }])],
  };
  return serve((p, base) => {
    const u = new URL(p, base);
    if (u.pathname === "/products.json") return [200, "application/json",
      JSON.stringify({ products: pages[u.searchParams.get("page") ?? "1"]
        ?? [] })];
    if (u.pathname === "/") return home("", "<script>var Shopify = "
      + "{}; Shopify.currency = {\"active\":\"AED\",\"rate\":\"1.0\"};"
      + "</script>");
    if (u.pathname.startsWith("/products/")) return html(
      "<h1>Product</h1><div class=\"price\">AED 899</div>");
    return null;
  });
}

export function wooShop(): Promise<Shop> {
  const item = (id: number, name: string, cat: string,
    extra: object) => ({ id, name, permalink: `/product/${id}`,
    categories: [{ name: cat }], images: [{ src: `/img/${id}.jpg` }],
    ...extra });
  const pr = (reg: string, now: string) => ({ regular_price: reg,
    price: now, currency_code: "AED", currency_minor_unit: 2 });
  const pages: Record<string, object[]> = { "1": [
    item(10, "Willow Toddler Bed", "Beds", { prices: pr("129900",
      "99900"), on_sale: true, is_in_stock: true,
    variations: [{ id: 1, attributes: [{ name: "Size", value: "Small" }] },
      { id: 2, attributes: [{ name: "Size", value: "Large" }] }] }),
    item(11, "Pebble Rocker", "Nursery Furniture", { prices: pr("45000",
      "45000"), on_sale: false, is_in_stock: false })],
  "2": [item(12, "Moon Crib", "Cribs", { prices: pr("210000",
    "210000"), on_sale: false, is_in_stock: false,
  is_on_backorder: true })] };
  return serve((p, base) => {
    const u = new URL(p, base);
    if (u.pathname === "/wp-json/wc/store/v1/products") {
      const page = u.searchParams.get("page") ?? "1";
      return [200, "application/json", JSON.stringify(pages[page] ?? [])];
    }
    if (u.pathname === "/") return home();
    return null;
  });
}
