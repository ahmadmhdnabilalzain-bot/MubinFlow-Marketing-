# Playbook: English and Arabic pairs with hreflang

Trigger: a site serves English and Arabic, or the audit reports
`hreflang-*` findings. Inputs: `audit.json`, the site's language
structure from the [multilingual playbook](multilingual-seo.md).
Output: hreflang rows in a `seo-change-set`
([template](../templates/seo-change-set.md)).

## What hreflang is for

It tells the search engine that two URLs are the same page in two
languages, so the right one is shown to the right searcher. It does
not rank a page and it does not translate one. A wrong tag is ignored
rather than punished, so the cost of an error is the wrong language
showing, and that is lost Arabic traffic the client may never notice.

## What the check reads

For each English and Arabic pair the site-audit check reports:

- **Return links**: if the English page names the Arabic page, the
  Arabic page must name the English one. A missing return makes the
  tags unreliable [S11].
- **Self link**: each page lists itself among its alternates [S11].
- **x-default**: the fallback for a language selector or an
  unmatched visitor [S11].
- **Language codes**: `ar` and `en` are the safe choices; a region is
  allowed after the language (`en-AE`) but never alone [S11].
- **Status**: every alternate answers 200 and is not redirected or
  blocked by `noindex` or the robots file.

## Steps

1. List the pairs the site actually has. A pair is two URLs with the
   same content in two languages, not two pages with similar topics.
   Done when pages with no pair are named: they carry no tag.
2. Read the findings by cause. A template fault (the header builds
   the tags with the wrong code) fixes hundreds of rows at once.
3. Open one pair in each direction. Check the Arabic page is Arabic,
   with `lang="ar"` and `dir="rtl"`, and not an English page under
   an Arabic URL. The `arabic-check` package renders the page and
   reads it back by OCR; the tool alone cannot.
4. Fix the method, not the row. Use one method only: HTML head, HTTP
   header or sitemap [S11]. Mixing them hides which one is wrong.
5. Check canonicals. Each language page canonicalises to itself; a
   canonical pointing at the English page cancels the Arabic one.
6. Check the visible switcher links to the equivalent page, not to
   the other language's home page [S41].
7. Re-run the check after the fix and compare counts. Done when
   every row either passes or has a named reason.

## Decision points

- Country variants (`en-AE`, `en-GB`): add them only when the copy
  genuinely differs; one `en` page is cleaner than two near-copies
  [judgment].
- `x-default` on a language selector page: yes. On a page that is
  simply the English version: usually leave it with `en`.
- An Arabic page that is only a machine translation: report that to
  the copywriter before spending effort on tags. Good tags on thin
  Arabic pages help nobody.
- Search Console shows the Arabic page indexed but no impressions:
  the tags may be fine; check Arabic keyword research first.

## Failure modes

- Return links missing on a third of pages after a CMS update.
  Detect: the check's return-link count falls on re-run.
- Relative URLs in tags. Detect: tags must be fully qualified [S11].
- Arabic pages blocked in the robots file. Detect: status column.

## Effort

A template fix takes hours; a site with hand-made tags takes a day
per hundred pages [judgment].

