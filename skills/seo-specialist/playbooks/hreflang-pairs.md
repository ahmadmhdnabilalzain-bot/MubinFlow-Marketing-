# Playbook: English and Arabic pairs with hreflang

Trigger: a site serves English and Arabic, or the audit reports
`hreflang-*` findings. Inputs: `audit.json`, the site's language
structure from the [multilingual playbook](multilingual-seo.md).
Output: hreflang rows in a `seo-change-set`
([template](../templates/seo-change-set.md)).

Verified: 2026-12-14.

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
  tags unreliable [S12200].
- **Self link**: each page lists itself among its alternates [S12200].
- **x-default**: the fallback for a language selector or an
  unmatched visitor [S12200].
- **Language codes**: `ar` and `en` are the safe choices; a region is
  allowed after the language (`en-AE`) but never alone [S12200].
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
   an Arabic URL. The Arabic gate (4me) and `site_look` are how you
   check it.
4. Fix the method, not the row. Use one method only: HTML head, HTTP
   header or sitemap [S12200]. Mixing them hides which one is wrong.
5. Check canonicals. Each language page canonicalises to itself; a
   canonical pointing at the English page cancels the Arabic one.
6. Check the visible switcher links to the equivalent page, not to
   the other language's home page [S14077].
7. Re-run the check after the fix and compare counts. Done when
   every row either passes or has a named reason.

## The rules as Google states them today

Read on 2026-12-14 [S12200]:

- Three methods give the same signal: `<link>` elements in the head, a
  `Link:` HTTP header (the only way for a PDF), or the XML sitemap.
  Pick one per site.
- Each version lists itself and every other version. If two pages do
  not point at each other the tags are ignored; that is a security
  rule so another site cannot claim your page as its alternate. You may
  omit some languages on some pages; Google still processes the pairs
  that point at each other.
- Google does not use hreflang or the HTML `lang` attribute to detect
  the page's language; it reads the text.
- URLs are fully qualified, with `https://`.
- The code is ISO 639-1 language, then an optional ISO 3166-1 alpha 2
  region. A region alone is not allowed. Codes outside those lists,
  such as `es-419`, are not supported. Case does not matter; capital
  region (`en-AE`) is the convention.
- `x-default` is the fallback for unmatched languages, selectors and
  auto-redirecting homes.
- Sitemap entries each carry the whole set, itself included; a
  sitemap holds only descendant URLs of its own folder.

For this client: Arabic is `ar`, English `en`; `ar-AE` is valid but
adds nothing unless a second Arabic version exists for another
country [judgment].

## Choosing the method

- Brief: CMS with a plugin that writes head tags and under 5,000 URLs.
  Head tags. Fits: easy to view-source. Does not fit: pages the CMS
  builds outside the template, which lack tags.
- Brief: thousands of URLs, an engineering team, a sitemap already
  generated. Sitemap. Fits: one file to audit and diff in code
  review. Does not fit: a site with no sitemap process.
- Brief: PDFs or downloads in two languages. `Link:` header; the only
  method for non-HTML [S12200].
- Brief: domain move with language folders. Do the move first
  ([site-move](site-move-redirects.md)) then retag; changing both at
  once hides which one broke.
- Brief: Arabic copy not ready. Do not tag at all; a tag to a thin or
  missing page is waste. Ship the Arabic first.
- Never run two methods that disagree; Google merges, and the audit
  cannot say which one is wrong.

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
- Relative URLs in tags. Detect: tags must be fully qualified [S12200].
- Arabic pages blocked in the robots file. Detect: status column.

## Effort

A template fix takes hours; a site with hand-made tags takes a day
per hundred pages [judgment].


## Sample test: canonical and hreflang across languages

A template fault shows up in a sample before a full crawl. After any
release that touches the head, the cache, the router or the sitemap,
run this on a sample, then confirm with a full crawl.

Sample: 500 URLs, stratified by template (home, category, product or
listing, article) and by language, taken from the sitemap, with every
money template present. With zero faults in 500, you can say the true
fault rate is probably under 0.6 per cent (the rule of three: 3 divided
by 500); one fault means look for a template cause. [judgment]

The web-developer runs this sample from your spec. For each URL, fetch
it as a crawler would (server response, then the
rendered page) and record:

1. Status 200, no redirect, no `noindex`, not blocked in robots.
2. The canonical: it is present once, fully qualified, and points at
   the same URL and the same language. An Arabic page whose canonical is
   the English one is a cross-language canonical: Google may then drop
   the Arabic page from the index. [S14020] Pass line: zero.
3. The hreflang set: it lists the page itself and its partner, with
   the language codes the site uses, fully qualified. [S12200]
4. The return: open the partner and check it lists the first page.
   If two pages do not point at each other the tags are ignored. [S12200]
5. The language of the visible text matches the code. Google does not
   read hreflang or `lang` to detect language, it reads the text, so an
   English page under an Arabic URL is a content fault, not a tag
   fault. [S12200]
6. The sitemap entry agrees: the same pairs, the true `lastmod`, one
   method for the tags.
7. Where a cache or CDN sits in front, request the URL twice, once
   with an Arabic `Accept-Language` and once without; the answers must
   not differ for the same URL, and the cache must key on the full
   URL and not on a header.

Report a table: template, language, sample size, faults by check, the
worst example URL. Acceptance for a fix: 500 sampled URLs, zero
cross-language canonicals, return pairs on 100 per cent, then a full
crawl and URL Inspection on five Arabic URLs showing the Google-selected
canonical equal to the user-declared one.
