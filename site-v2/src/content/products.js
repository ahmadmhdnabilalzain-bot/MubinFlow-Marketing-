// The eight MubinFlow products. One entry here puts a product on the
// page: the tour scene, the family wall and the copy lookups.
// LEDGER 4ir (eight products) and 4is (a coming-soon product is a name
// and a "Coming soon" mark: no line, no link, no button).

export const PRODUCTS = [
  { id: "marketing", live: true, kind: "site",
    screen: "/products/mubinflow-marketing-work-page.webp", size: [780, 520] },
  { id: "insurance", live: true, kind: "contact",
    screen: "/products/mubinflow-insurance-brokers-renewals-desk.webp",
    size: [1440, 500] },
  { id: "projects", live: false, kind: "contact" },
  { id: "legal", live: false, kind: "contact" },
  { id: "fnb", live: false, kind: "contact" },
  { id: "events", live: false, kind: "contact" },
  { id: "facilities", live: false, kind: "contact" },
  { id: "factories", live: false, kind: "contact" },
];

// The contact page names the product in its query.
const QUERY = { insurance: "insurance-brokers" };

// The Marketing site's home. A placeholder until its address is real.
const MARKETING = "/marketing/";

// Pages render.mjs and the build produce. A link to anything else is
// plain text or dropped (LEDGER 4kl); the dist crawl test checks this.
const BUILT = ["/", "/en/", "/ar/"];

/** The href if its page is built, else null (no link). */
export const built = (href) => (href && BUILT.includes(href.split(/[?#]/)[0])
  ? href : null);

/** Where a product leads, for a language prefix ("" or "/ar"). */
export function hrefFor(product, prefix) {
  if (product.kind === "site") return `${prefix}${MARKETING}`;
  if (!product.live) return null;
  return `${prefix}/contact/?product=${QUERY[product.id]}`;
}
