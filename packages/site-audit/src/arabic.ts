// Arabic, as far as a machine can tell: do Arabic pages exist, are
// they linked, are they marked and laid out right to left, which
// digits do they use. It never scores the Arabic as read; only a
// person who reads Arabic can.
import { Bag } from "./rules";
import { keyOf } from "./site";
import type { ArabicReport, Facts, Measured } from "./types";

const AR_URL = /(^|\/)ar(\/|$)|[?&]lang=ar\b/i;
const AR_TEXT = /العربية|عربي|arabic/i;
const isAr = (l: string | null | undefined) => /^ar\b/i.test(l ?? "");

function arabicUrl(u: string): boolean {
  const x = new URL(u);
  return AR_URL.test(x.pathname + x.search) || /^ar\./i.test(x.hostname);
}

/** A crawled page that is Arabic by its own marks or its address. */
export function isArabicPage(p: Facts, pages: Facts[]): boolean {
  if (isAr(p.lang) || arabicUrl(p.finalUrl)) return true;
  return pages.some((q) => q.alternates.some((a) => isAr(a.lang)
    && keyOf(a.href) === keyOf(p.finalUrl)));
}

/** The Arabic twin of the home page, else the first Arabic page. */
export function arabicHome(pages: Facts[], start: string): string | null {
  const home = pages.find((p) => keyOf(p.url) === keyOf(start));
  const alt = home?.alternates.find((a) => isAr(a.lang));
  if (alt) return alt.href;
  const ar = pages.find((p) => isArabicPage(p, pages));
  return ar ? ar.finalUrl : null;
}

function linkedFromHome(home: Facts | undefined): boolean {
  if (!home) return false;
  return home.alternates.some((a) => isAr(a.lang))
    || home.links.some((l) => isAr(l.hreflang) || arabicUrl(l.href)
      || AR_TEXT.test(l.text));
}

function browserOf(url: string, ms: Measured[]) {
  const m = ms.find((x) => x.locale === "ar" && keyOf(x.page) === keyOf(url)
    && x.kind === "desktop");
  return m ? { dirRtl: m.dirRtl, overflowX: m.overflowX,
    navMirrored: m.navMirrored } : undefined;
}

const NOTE = "Machine signs only. No score is given for the Arabic: a "
  + "person who reads Arabic must read these pages for wording, tone, "
  + "spelling and whether each page says what its English twin says.";

/** The Arabic report and its findings. */
export function arabicChecks(bag: Bag, pages: Facts[], start: string,
  ms: Measured[]): ArabicReport {
  const home = pages.find((p) => keyOf(p.url) === keyOf(start));
  const ar = pages.filter((p) => isArabicPage(p, pages));
  const linked = linkedFromHome(home);
  const exists = ar.length > 0 || linked;
  const at = home?.finalUrl ?? start;
  if (!exists) bag.add("arabic-missing", { url: at });
  else if (!linked) bag.add("arabic-unlinked", { url: at,
    element: "a[hreflang=ar], link[rel=alternate][hreflang=ar]" });
  if (exists && !pages.some((p) => p.alternates.length > 0)) {
    bag.add("hreflang-missing", { url: at,
      element: "link[rel=alternate][hreflang]" });
  }
  const rows = ar.map((p) => {
    const b = browserOf(p.finalUrl, ms);
    signs(bag, p, b);
    return { url: p.finalUrl, lang: p.lang, dir: p.dir, digits: p.digits,
      ...(b ? { browser: b } : {}) };
  });
  return { exists, linked, pages: rows, scored: false, note: NOTE };
}

function signs(bag: Bag, p: Facts, b: { dirRtl: boolean;
  navMirrored: boolean | null } | undefined): void {
  const url = p.finalUrl;
  if (!isAr(p.lang)) bag.add("arabic-lang", { url, element: "html",
    value: `lang=${p.lang ?? "(none)"}` });
  if (p.dir?.toLowerCase() !== "rtl" && b?.dirRtl !== true) {
    bag.add("arabic-dir", { url, element: "html",
      value: `dir=${p.dir ?? "(none)"}` });
  }
  if (b?.navMirrored === false) bag.add("arabic-mirror", { url,
    element: "header a, nav a", value: "links sit on the left" });
  if (p.digits.latin > 0 && p.digits.arabic > 0) bag.add("arabic-digits", {
    url, value: `${p.digits.latin} Latin, ${p.digits.arabic} Arabic-Indic` });
  bag.add("arabic-unread", { url,
    value: `${p.digits.letters} Arabic letters` });
}
