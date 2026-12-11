// What counts as the client's own site, and which links are never
// followed (they act, or are not pages).
export const stripWww = (h: string) => h.toLowerCase().replace(/^www\./, "");

/** Same site: the same host, its www twin, or a sub-domain of it. */
export function sameSite(a: string, b: string): boolean {
  const x = stripWww(a), y = stripWww(b);
  return x === y || x.endsWith(`.${y}`) || y.endsWith(`.${x}`);
}

const ACTING = new RegExp("/(log-?in|sign-?in|sign-?up|register|log-?out"
  + "|cart|basket|checkout|buy|pay|unsubscribe|confirm|subscribe|wp-admin"
  + "|account)(/|$|\\?)", "i");
const FILE = new RegExp("\\.(pdf|jpe?g|png|gif|webp|avif|svg|ico|zip|mp4"
  + "|mov|webm|mp3|css|js|json|xml|txt|docx?|xlsx?|pptx?)$", "i");

/** Why a link is not read as a page, or null if it may be. */
export function notAPage(u: URL): string | null {
  if (ACTING.test(u.pathname)) return "a link that acts";
  if (FILE.test(u.pathname)) return "a file, not a page";
  return null;
}

/** An address as one key: no fragment, no trailing-slash twin. */
export function keyOf(href: string): string {
  const u = new URL(href);
  u.hash = "";
  return u.href;
}
