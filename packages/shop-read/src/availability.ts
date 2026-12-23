// Words for stock, as shops write them, mapped to three states.
import type { Availability } from "./types";

/** schema.org URLs, Open Graph words and plain labels. */
export function availabilityOf(raw: unknown): Availability {
  if (typeof raw !== "string") return "unknown";
  const s = raw.toLowerCase().replace(/[\s_-]+/g, "");
  if (/preorder|presale|backorder|comingsoon/.test(s)) return "pre-order";
  if (/outofstock|soldout|oos|discontinued|unavailable/.test(s)) {
    return "out-of-stock";
  }
  if (/instock|limitedavailability|onlineonly|available/.test(s)) {
    return "in-stock";
  }
  return "unknown";
}

/** A price from text such as "AED 1,299.00" or "1299 د.إ". */
export function priceOf(raw: unknown): number | null {
  const s = typeof raw === "number" ? String(raw)
    : typeof raw === "string" ? raw : "";
  // Arabic-Indic digits and separators are read as Western ones.
  const west = s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15))
    .replace(/٬/g, ",").replace(/٫/g, ".");
  const m = west.replace(/\s/g, "").match(/(\d[\d,]*(?:\.\d+)?)/);
  if (m === null || m[1] === undefined) return null;
  const n = Number(m[1].replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

const ISO = /^[A-Z]{3}$/;
/** An ISO currency code, or null. */
export function currencyOf(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const c = raw.trim().toUpperCase();
  return ISO.test(c) ? c : null;
}
