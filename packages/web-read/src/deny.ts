// Sites that shut out AI agents (LEDGER 4ef, 4et): no route reads them.
// A host here covers its subdomains; a path rule covers one path only.

/** Hosts shut out whole. */
export const SHUT_OUT_HOSTS: readonly string[] = [
  "behance.net", "envato.com", "designrush.com", "magnific.com",
];

/** Host and path prefix shut out in part (a robots-disallowed path). */
export const SHUT_OUT_PATHS: readonly { host: string; path: string }[] = [
  { host: "dribbble.com", path: "/search" },
];

const under = (h: string, d: string) => h === d || h.endsWith(`.${d}`);

/** A host with and without `www.` is one site. */
export const sameSite = (a: string, b: string): boolean =>
  a.replace(/^www\./, "") === b.replace(/^www\./, "");

/** Why a URL may not be read, or null when it may. */
export function shutOut(url: string): string | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  const h = u.hostname.toLowerCase();
  for (const d of SHUT_OUT_HOSTS) {
    if (under(h, d)) return `${d} shuts out AI agents; it is not read`;
  }
  for (const r of SHUT_OUT_PATHS) {
    if (under(h, r.host) && (u.pathname === r.path
      || u.pathname.startsWith(`${r.path}/`))) {
      return `${r.host}${r.path} shuts out AI agents; it is not read`;
    }
  }
  return null;
}
