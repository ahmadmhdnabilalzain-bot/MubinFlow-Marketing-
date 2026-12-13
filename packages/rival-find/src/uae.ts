import type { SiteFacts, UaeSignal } from "./types";

const CITY = new RegExp("\\b(dubai|abu dhabi|sharjah|ajman|"
  + "ras al khaimah|fujairah|umm al quwain|al ain|"
  + "united arab emirates)\\b", "iu");
const STREET = new RegExp("\\b(po box|p\\.o\\. box|street|road|"
  + "warehouse|showroom|deliver|delivery|shipping)\\b", "iu");

/** Signals that a shop is in the UAE; two are needed. */
export function uaeSignals(s: SiteFacts): UaeSignal[] {
  const out: UaeSignal[] = [];
  if (/(\+|00)\s?971[\s\d-]{7,}/u.test(s.text)) out.push("phone");
  if (/\bAED\b|د\.إ|\bDhs?\b/u.test(s.text)) out.push("aed");
  const addr = CITY.test(s.text) && (STREET.test(s.text)
    || s.links.some((l) => /deliver|shipping/iu.test(l)));
  if (addr) out.push("address");
  if (hostOf(s.url).endsWith(".ae")) out.push("domain");
  return out;
}

export const hostOf = (u: string): string => {
  try { return new URL(u).hostname.replace(/^www\./u, ""); }
  catch { return u; }
};
