// The eight MubinFlow products. One entry here puts a product on the
// page: the tour scene, the family wall and the copy lookups.
// LEDGER 4ir (eight products) and 4is (a coming-soon product is a name
// and a "Coming soon" mark: no line, no link, no button).

export const PRODUCTS = [
  { id: "marketing", live: true, kind: "site",
    screen: "/products/marketing-work.webp", size: [780, 520] },
  { id: "insurance", live: true, kind: "contact",
    screen: "/products/insurance-renewals.webp", size: [1440, 500] },
  { id: "projects", live: false, kind: "contact" },
  { id: "legal", live: false, kind: "contact" },
  { id: "fnb", live: false, kind: "contact" },
  { id: "events", live: false, kind: "contact" },
  { id: "facilities", live: false, kind: "contact" },
  { id: "factories", live: false, kind: "contact" },
];

// The contact page names the product in its query.
const QUERY = { insurance: "insurance-brokers" };

// LEDGER 4sx: Marketing's Start opens the client app built in this
// repo (apps/web, served under /marketing): its own Start route sends
// a signed-in client home and anyone else to sign-up, language kept.
export const APP_START = "/marketing/start";

// Pages render.mjs and the build produce. A link to anything else is
// plain text or dropped (LEDGER 4kl); the dist crawl test checks this.
const BUILT = ["/", "/en/", "/ar/"];
// Routes of the client app on the same domain, not built here.
export const APP_ROUTES = [APP_START];

/** The href if its page is built or is a route of the app, else null
 * (no link). */
export const built = (href) => {
  const path = href ? href.split(/[?#]/)[0] : "";
  return BUILT.includes(path) || APP_ROUTES.includes(path) ? href : null;
};

/** Where a product leads, for a language prefix ("" or "/ar"). */
export function hrefFor(product, prefix) {
  if (product.kind === "site") {
    return prefix === "/ar" ? `${APP_START}?lang=ar`
      : `${APP_START}?lang=en`;
  }
  if (!product.live) return null;
  return `${prefix}/contact/?product=${QUERY[product.id]}`;
}
