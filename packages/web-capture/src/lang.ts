// `--lang ar|en`: follow the page's own link to the other language.
// It reads the page's `hreflang` alternates, then visible links
// labelled with the language; it clicks no form and types nothing.
import type { Scene } from "./scene";

export type LangLink = { href: string; how: string } | null;
export type Want = "ar" | "en";

/** Finds the link to `want` on the page, or null. Runs in the page. */
export function findLangLink(want: string): LangLink {
  const labels: Record<string, string[]> = {
    ar: ["العربية", "عربي", "عربى", "arabic", "ar"],
    en: ["english", "en", "الإنجليزية", "الانجليزية", "إنجليزي"] };
  const abs = (h: string) => { try { return new URL(h, location.href).href;
  } catch { return ""; } };
  const same = (h: string) => h !== "" && h !== location.href
    && !h.startsWith("javascript:");
  for (const l of Array.from(document.querySelectorAll<HTMLLinkElement>(
    "link[rel~=alternate][hreflang]"))) {
    const code = l.hreflang.toLowerCase();
    if ((code === want || code.startsWith(`${want}-`)) && same(abs(l.href)))
      return { href: abs(l.href), how: `hreflang ${l.hreflang}` };
  }
  const vis = (e: Element) => { const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden"
      && s.display !== "none"; };
  const norm = (t: string) => t.replace(/\s+/g, " ").trim().toLowerCase();
  for (const a of Array.from(document.querySelectorAll<HTMLAnchorElement>(
    "a[href]"))) {
    if (!vis(a)) continue;
    const names = [a.textContent ?? "", a.getAttribute("aria-label") ?? "",
      a.title, a.lang, a.getAttribute("hreflang") ?? ""].map(norm);
    if (names.some((n) => labels[want]!.includes(n)) && same(abs(a.href)))
      return { href: abs(a.href), how: `link "${norm(a.textContent ?? "")
        || names.find((n) => n) || want}"` };
  }
  return null;
}

/** True if the page already speaks `want` (by its `lang`). */
export const speaks = (lang: string, want: Want) =>
  lang.toLowerCase().startsWith(want);

/** Moves the scene to the other language if the page offers a link
 * to it. Returns a note for the manifest. */
export async function followLang(sc: Scene, want: Want, hosts: string[],
  go: (url: string) => Promise<number>): Promise<string> {
  const have = await sc.page.evaluate(() => document.documentElement.lang);
  if (speaks(have, want)) return `the page is already in ${want}`;
  const link = await sc.page.evaluate(findLangLink, want);
  if (!link) return `no ${want} link was found on the page; captured as `
    + "it opened";
  const host = new URL(link.href).hostname.toLowerCase();
  if (!hosts.includes(host)) return `the ${want} link (${link.how}) leaves `
    + "the site; captured as it opened";
  sc.status = await go(link.href);
  sc.finalUrl = sc.page.url();
  return `followed the page's own ${want} link (${link.how})`;
}
