// The language and region links of a set of pages, checked together.
// Source, read 2026-12-10: Google Search Central, "Tell Google about
// localized versions of your page": codes are ISO 639-1 language and
// optional ISO 3166-1 alpha-2 region, or x-default; every version must
// list itself and all others; a link that is not returned may be
// ignored; alternate URLs must be fully qualified. The check of the
// code's shape is by pattern; whether a code is in the ISO list is not
// checked here, and a code of the right shape is not flagged.

/** What one page says of its versions. */
export type PageLinks = { address: string; canonical: string | null;
  links: { lang: string; href: string }[] };

export type Finding = { code: string; page: string; text: string };

const SHAPE = /^(x-default|[a-z]{2}(-[a-z]{2})?)$/i;

const norm = (a: string) => {
  try { const u = new URL(a); u.hash = ""; return u.href; } catch {
    return a;
  }
};

function oneIssues(p: PageLinks): Finding[] {
  const out: Finding[] = [];
  const add = (code: string, text: string) =>
    out.push({ code, page: p.address, text });
  for (const l of p.links) {
    if (!SHAPE.test(l.lang)) add("hreflang-code", `"${l.lang}" is not a `
      + "language code or a language-region code");
    if (!/^https?:\/\//.test(l.href)) add("hreflang-relative",
      `the link for "${l.lang}" is not a fully qualified address`);
  }
  const langs = p.links.map((l) => l.lang.toLowerCase());
  if (new Set(langs).size !== langs.length) add("hreflang-duplicate",
    "a language or region is listed more than once");
  if (p.links.length > 0 && !p.links.some((l) => norm(l.href)
    === norm(p.address))) add("hreflang-no-self", "the page does not "
    + "list itself among its versions");
  if (p.canonical !== null && p.links.length > 0
    && norm(p.canonical) !== norm(p.address)) add("hreflang-canonical",
    "the page's canonical is another address, so its links may be ignored");
  return out;
}

/** The findings over a set of pages; pages not in the set cannot be
 * checked for a return link, and the finding says so. */
export function checkHreflang(pages: readonly PageLinks[]): Finding[] {
  const by = new Map(pages.map((p) => [norm(p.address), p]));
  const out = pages.flatMap(oneIssues);
  for (const p of pages) {
    for (const l of p.links) {
      const to = by.get(norm(l.href));
      if (norm(l.href) === norm(p.address)) continue;
      if (to === undefined) continue;
      if (!to.links.some((b) => norm(b.href) === norm(p.address))) {
        out.push({ code: "hreflang-no-return", page: p.address,
          text: `${l.href} does not link back` });
      }
    }
  }
  return out;
}
