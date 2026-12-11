// The plain-HTML shop: sitemap, four product pages in four styles,
// and a page robots.txt forbids. A second site has no sitemap.
import { home, html, serve, type Shop } from "./shops";

const ld = (o: object) => `<script type="application/ld+json">`
  + `${JSON.stringify({ "@context": "https://schema.org", ...o })}</script>`;

const pages: Record<string, [number, string, string]> = {
  "/product/oak-cot": html("<h1>Oak Cot</h1><button>Add to basket"
    + "</button>", ld({ "@type": "Product", name: "Oak Cot",
    image: ["https://cdn.example/oak.jpg"], offers: { "@type": "Offer",
      price: "720", priceCurrency: "AED",
      availability: "https://schema.org/InStock",
      priceSpecification: [{ "@type": "UnitPriceSpecification",
        priceType: "https://schema.org/ListPrice", price: "900" }] } })
    + ld({ "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home" },
      { "@type": "ListItem", position: 2, name: "Cots" },
      { "@type": "ListItem", position: 3, name: "Oak Cot" }] })),
  "/product/pine-table": html(`<div itemscope
    itemtype="https://schema.org/Product"><h1 itemprop="name">Pine Table
    </h1><span itemprop="category">Changing Tables</span>
    <div itemprop="offers" itemscope itemtype="https://schema.org/Offer">
    <meta itemprop="priceCurrency" content="AED"><span itemprop="price"
    content="450">AED 450</span><link itemprop="availability"
    href="https://schema.org/OutOfStock"></div></div>`),
  "/product/lamp": html("<h1>Star Lamp</h1>", `<meta property="og:type"
    content="product"><meta property="og:title" content="Star Lamp">
    <meta property="product:price:amount" content="300">
    <meta property="product:price:currency" content="AED">
    <meta property="product:availability" content="preorder">`),
  "/product/mystery": html("<h1>Mystery Box</h1><div class=\"price\">"
    + "Ask us</div><p>Sold out</p>"),
  "/product/hidden": html("<h1>Hidden</h1><div class=\"price\">AED 1"
    + "</div>"),
};

export function plainShop(): Promise<Shop> {
  return serve((p, base) => {
    if (p === "/robots.txt") return [200, "text/plain", "User-agent: *\n"
      + `Disallow: /product/hidden\nSitemap: ${base}/sitemap.xml\n`];
    if (p === "/sitemap.xml") return [200, "application/xml", "<urlset>"
      + [...Object.keys(pages), "/about"].map((x) => `<url><loc>${base}`
      + `${x}</loc></url>`).join("") + "</urlset>"];
    if (p === "/") return home();
    return pages[p] ?? (p === "/about" ? html("<h1>About</h1>") : null);
  });
}

export function crawlShop(): Promise<Shop> {
  const prod = (n: string) => html(`<h1>${n}</h1><div class="price">`
    + `AED 100</div><button>Add to cart</button>`);
  return serve((p) => {
    if (p === "/") return home("<a href=\"/cots\">Cots</a>"
      + "<a href=\"/product/a\">a</a><a href=\"/logout\">out</a>"
      + "<a href=\"/cart\">cart</a>");
    if (p === "/cots") return html("<h1>Cots</h1><a href=\"/product/b\">"
      + "b</a><a href=\"/product/c\">c</a><a href=\"/product/d\">d</a>");
    const m = p.match(/^\/product\/(\w)$/);
    return m ? prod(`Item ${m[1]}`) : null;
  });
}
