// A made-up bakery site on 127.0.0.1 for the conversion, other-engine
// and store checks. "good" has every sign present; "bare" has none.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export interface Site { url: string; close: () => Promise<void> }

const LONG = "A clear description of this page that runs to a sensible "
  + "length for a search result, long enough to pass the checks.";
const doc = (title: string, head: string, body: string, lang = "en") =>
  `<!doctype html><html lang="${lang}"${lang === "ar" ? " dir=\"rtl\"" : ""}>`
  + "<head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\""
  + `width=device-width"><title>${title}</title><meta name="description" `
  + `content="${LONG}">${head}</head><body>${body}</body></html>`;

const ld = (o: object) => `<script type="application/ld+json">`
  + `${JSON.stringify({ "@context": "https://schema.org", ...o })}</script>`;
const product = (offers: object | undefined) => ld({ "@type": "Product",
  name: "Date and walnut loaf", ...(offers ? { offers } : {}) });
const offer = (price: number, cur: string) => ({ "@type": "Offer", price,
  priceCurrency: cur, availability: "https://schema.org/InStock" });
const buy = "<h1>Date loaf</h1><p>AED 59</p><button>Add to cart</button>";
const links = ["/late", "/ar", "/spa", "/video", "/video-ok", "/shop/good",
  "/shop/plain", "/shop/bare", "/shop/usd", "/shop/mismatch"]
  .map((l) => `<a href="${l}">p</a>`).join("");
const filler = "<li><span>menu</span></li>".repeat(45);
const fields = Array.from({ length: 9 }, (_, i) => `<input name="f${i}">`)
  .join("");
const yt = "<iframe src=\"https://www.youtube.com/embed/abc\"></iframe>";

function pages(v: "good" | "bare"): Record<string, string> {
  const good = v === "good";
  return {
    "/": doc("Oud Lane Bakery in Dubai", good
      ? "<meta name=\"msvalidate.01\" content=\"abc123\">" : "",
    `<h1>Oud Lane Bakery</h1>${good ? "<a href=\"/ar\">Order a cake"
      + "</a><p>Rated 4.9 by 120 clients. Licensed in Dubai.</p>"
      : "<p>Fresh bread each day.</p>"}${links}`),
    "/late": doc("Late call to action and a long form", "",
      `<h1>Cakes</h1><ul>${filler}</ul><a href="/">Order now</a>`
      + `<form action="/s">${fields}</form>`),
    "/ar": doc("مخبز في دبي للكعك الطازج كل يوم", "",
      "<h1>مرحبا</h1><button>احجز الآن</button><form><input name=\"a\">"
      + "<input name=\"b\"><input name=\"c\"></form>", "ar"),
    "/spa": doc("A page that is all script", "", "<div id=\"app\"></div>"
      + "<script src=\"/a.js\"></script><script src=\"/b.js\"></script>"
      + "<script src=\"/c.js\"></script>"),
    "/video": doc("A baking video with no markup", "", `<h1>Watch</h1>${yt}`
      + `<p>${LONG.repeat(3)}</p>`),
    "/video-ok": doc("A baking video with markup", ld({
      "@type": "VideoObject", name: "Baking", description: "How",
      thumbnailUrl: "https://x.test/t.jpg", uploadDate: "2026-12-01" }),
    `<h1>Watch</h1>${yt}<p>${LONG.repeat(3)}</p>`),
    "/shop/good": doc("Date and walnut loaf, AED 59", product(
      offer(59, "AED")), buy),
    "/shop/plain": doc("Date and walnut loaf with no markup", "", buy),
    "/shop/bare": doc("Date loaf with a bare Product", product(undefined),
      buy),
    "/shop/usd": doc("Date loaf priced in dollars", product(offer(59, "USD")),
      buy),
    "/shop/mismatch": doc("Date loaf with a different price", product(
      offer(49, "AED")), buy),
  };
}

export async function seoSite(v: "good" | "bare"): Promise<Site> {
  const p = pages(v);
  const srv: Server = createServer((req, res) => {
    const path = new URL(req.url ?? "/", "http://x").pathname;
    const html = p[path];
    res.writeHead(html ? 200 : 404, { "content-type": "text/html" });
    res.end(html ?? "<h1>not found</h1>");
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/`;
  return { url, close: () => new Promise((ok) => { srv.close(() => ok()); }) };
}
