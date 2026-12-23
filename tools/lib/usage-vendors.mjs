// Vendors that charge per call, in the usage meter (LEDGER 4ro): Mailgun
// (an email sent) and X (a post read or written); ScrapeCreators is on
// hold (4ic). The price rows are in usage-prices.json, read on
// the dates and pages they name. Pure: no file, no network.
export const VENDOR_HOSTS = {
  "api.mailgun.net": "mailgun", "api.eu.mailgun.net": "mailgun",
  "api.x.com": "x", "api.scrapecreators.com": "scrapecreators",
};

/** Vendors the owner has put on hold: no call, so no price row is kept
 * (LEDGER 4ic: no TikTok data purchase until the owner raises it). */
export const HELD_VENDORS = { scrapecreators: "4ic" };

/** Why a request to a held vendor is refused, or null. */
export function heldReason(r) {
  const held = HELD_VENDORS[r.provider];
  return held ? `${r.provider} is on hold (LEDGER ${held}): no call is `
    + "sent and no price is kept until the owner lifts it" : null;
}

/** X bills a post that carries a link at its own, dearer, row. */
const hasLink = (r) => /\/tweets$/.test(r.path)
  && /https?:\/\//i.test(String(r.json?.text ?? ""));

/** What an answered X read cost: it is billed by each post returned.
 * Null for any other call: the estimate stands. */
export function vendorActual(r, e, j) {
  if (r.provider !== "x" || r.method !== "GET" || e.micros == null
    || !Array.isArray(j?.data)) return null;
  const n = Math.max(j.data.length, 1);
  return { micros: n * e.micros, units: { requests: n } };
}

/** The price row a request is held at, or null when it is free. */
export function vendorRow(r) {
  switch (r.provider) {
    case "mailgun": return r.method === "POST"
      && /^\/v3\/[^/]+\/messages$/.test(r.path)
      ? "mailgun/foundation-50k:email" : null;
    case "x": return r.method === "GET" ? "x/post-read"
      : r.method !== "POST" ? null
        : hasLink(r) ? "x/post-create-url" : "x/post-create";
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
