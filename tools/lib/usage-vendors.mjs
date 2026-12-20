// Vendors that charge per call, in the usage meter (LEDGER 4ro): Mailgun
// (an email sent), X (a post read or written) and ScrapeCreators (one
// credit a request). The price rows are in usage-prices.json, read on
// the dates and pages they name. Pure: no file, no network.
export const VENDOR_HOSTS = {
  "api.mailgun.net": "mailgun", "api.eu.mailgun.net": "mailgun",
  "api.x.com": "x", "api.scrapecreators.com": "scrapecreators",
};

/** The price row a request is held at, or null when it is free. */
export function vendorRow(r) {
  switch (r.provider) {
    case "mailgun": return r.method === "POST"
      && /^\/v3\/[^/]+\/messages$/.test(r.path)
      ? "mailgun/foundation-50k:email" : null;
    case "x": return r.method === "GET" ? "x/post-read"
      : r.method === "POST" ? "x/post-create" : null;
    case "scrapecreators": return "scrapecreators/request";
    default: return null;
  }
}

/** What a request is held at, from its row (worst case for X: the
 * dearer of a plain post and a read). */
export function vendorEstimate(r, priceRow) {
  const row = vendorRow(r);
  const p = row ? priceRow(row) : null;
  if (!p) return { micros: null, units: {}, rows: [], basis: "no-row" };
  return { micros: p.micros, units: { requests: 1 }, rows: [row],
    basis: "estimate" };
}
