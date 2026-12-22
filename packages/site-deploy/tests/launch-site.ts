// A made-up client's built site, in two languages with a contact page,
// and what a launch of it is given. No real client, no real address.
import { fingerprintOf, inboxPrint } from "../src/release";
import type { LaunchState, Site, Tools } from "../src/launch";
// @ts-expect-error a flow tool in plain JavaScript
import { headersFile } from "../../../tools/lib/site-headers.mjs";

export const ORIGIN = "https://www.demo.example";
const enc = (s: string) => new TextEncoder().encode(s);
const PAGES = ["en/", "ar/", "en/contact/", "ar/contact/"];

const html = (path: string, words: string) => `<!doctype html><html lang="${
  path.slice(0, 2) || "en"}"${path.startsWith("ar") ? ' dir="rtl"' : ""}>`
  + `<head><link rel="canonical" href="${ORIGIN}/${path}"></head><body>`
  + `${words}${path.endsWith("contact/") ? '<form method="post" '
    + 'action="/api/forms/contact"></form>' : ""}</body></html>`;

export function build(words = "First words",
  product = "cakes"): Site {
  const files = ["", ...PAGES].map((p) => ({ path: `${p}index.html`,
    bytes: enc(html(p, words)) }));
  const map = PAGES.map((p) => `<url><loc>${ORIGIN}/${p}</loc></url>`)
    .join("");
  files.push({ path: "sitemap.xml", bytes: enc(`<urlset>${map}</urlset>`) },
    { path: "_headers", bytes: enc(headersFile(files.map((f) => ({
      file: f.path, csp: null })))) });
  return { job: "MF-DEMO-1", client: "demo-bakery", files,
    config: JSON.stringify({ form: { id: "contact", client: "demo-bakery",
      business: { en: "Demo", ar: "Demo" }, languages: ["en", "ar"],
      action: "/api/forms/contact", phone: "off", message: "required",
      destination: "inbox" }, events: {},
    values: { language: ["en", "ar"], product: [product] } }) };
}

export const STAGING_ENV = { MARKETING_SITE_STAGING_ACCOUNT_ID: "ours",
  MARKETING_SITE_STAGING_TOKEN: "staging-token-value",
  MARKETING_SITE_REVIEW_USER: "review",
  MARKETING_SITE_REVIEW_PASS: "review-pass-value" };

export function tools(): Tools {
  let n = 0;
  return { bundle: async (c) => `export default {}//CONFIG:${c}`,
    random: () => `rnd-${++n}-000000`, now: Date.now };
}

export function store() {
  const box: { state: LaunchState } = { state: {} };
  return box;
}

export const INBOX = "inbox@demo.example";
export const approvalOf = (site: Site) => ({
  fingerprint: fingerprintOf(site.files, site.config, INBOX),
  inbox: inboxPrint(INBOX), at: new Date().toISOString() });
