// Small checks shared by the three read-only adapters: a property
// name, a date, a count. Nothing here makes a call.
import { refuse } from "./answer";

export const num = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) ? v : undefined;

/** A Search Console property: `sc-domain:example.com` or a URL
 * prefix with a trailing slash. Null when fine, else the reason. */
export function siteWhy(site: unknown): string | null {
  if (typeof site !== "string" || site.length > 500) {
    return "the property is missing or over 500 characters";
  }
  if (/^sc-domain:[a-z0-9.-]+$/i.test(site)) return null;
  try {
    const u = new URL(site);
    return (u.protocol === "https:" || u.protocol === "http:")
      && site.endsWith("/") ? null : "a URL-prefix property is an "
      + "http or https address ending in /";
  } catch { return "the property is not sc-domain:name or an address"; }
}

/** A calendar day, YYYY-MM-DD. */
export function dayOk(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    return false;
  }
  return new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
}

export const bad = (why: string) => refuse("invalid-input", why);

/** Is `page` under the property? */
export function under(site: string, page: string): boolean {
  try {
    const u = new URL(page);
    if (site.startsWith("sc-domain:")) {
      const d = site.slice(10).toLowerCase();
      return u.hostname === d || u.hostname.endsWith(`.${d}`);
    }
    return u.href.startsWith(new URL(site).href);
  } catch { return false; }
}

export const at = (ms: number) => new Date(ms).toISOString();
