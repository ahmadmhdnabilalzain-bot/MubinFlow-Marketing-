# Playbook: multilingual SEO (Arabic and English)

Trigger: a site serves, or will serve, Arabic and English; or Arabic
traffic is weak. Inputs: `client-brief`, `copy-deliverable` (Arabic copy), site
structure, CMS language support. Outputs: structure decision in the `seo-audit`,
hreflang and URL rules in a `seo-change-set`, separate clusters in the
`keyword-map`.

Verified: 2026-12-14.

## Decide the structure first

Google lists these ways to separate languages: a country-code domain
(clearest country signal, costly), a subdomain, a subdirectory (easy,
one host), and URL parameters (not recommended). Each language version
needs its own URL, and the page language is judged from visible
content. [S41]

Default for UAE clients: one `.com` or `.ae` domain with language
subdirectories (`/en/`, `/ar/`) [judgment]. Reasons: links and trust
accumulate on one host, one CMS, simple hreflang. Use separate domains
only when the business runs separate legal entities or markets.

A ccTLD is a strong signal of the targeted country; geo meta tags are
ignored; do not adapt content by IP because Googlebot mostly crawls from
the US. [S41] See [UAE](../uae.md) for `.ae` notes.

## Steps

1. Choose the structure and write the rule. Done when every language has
   one URL pattern and the default-language decision is recorded.
2. Give each language its own URL for every page; never switch language
   by cookie, session or script on one URL. [S41]
   Google works out a page's language from its visible text, not from
   `lang` attributes or the URL, so keep one language for content and
   navigation per page and avoid side-by-side translations; translated
   boilerplate around one-language content creates duplicates in
   results [S41].
3. Add hreflang between every pair of language versions: each page lists
   itself and all alternates, return links are required or the tags are
   ignored, use fully qualified URLs; use the HTML, header or sitemap
   method, one only. [S11]
4. Language codes: ISO 639-1 language code, optional region; region
   alone is invalid. `ar` and `en` are the safe choices; add `-AE` only
   when you serve a genuinely UAE-specific variant. [S11]
5. Add `x-default` for a selector or fallback page. [S11]
6. Do not auto-redirect users by guessed language; offer a visible
   switcher linking the equivalent page. [S41]
7. Localise, do not translate: Arabic pages need Arabic keyword
   research, native copy, local examples, right-to-left layout, Arabic
   numerals or Western numerals as the audience expects, and local
   proof. A page that only carries translated text is a translation,
   not a localised page.
8. Titles, descriptions, headings, alt text, structured data and URL
   slugs are in the page language; slugs in Arabic script are allowed
   but percent-encoded in links, so check how the CMS and sharing apps
   handle them, or use an English transliterated slug consistently
   [judgment].
9. Same-language regional duplicates already on a site: country
   variants are out of scope here; point the canonical at the one
   `en` page. [S41]
10. Verify with the [hreflang pairs](hreflang-pairs.md) check: crawl
    with hreflang extraction; every reciprocal pair must return 200;
    Search Console properties per language folder for separate
    reporting.

## Translated results in Google

Google can show an English or Arabic result with a translated title
and snippet to a user in another listed language; the click opens a
machine-translated page [S32604]. Check Search appearance in Search
Console ([settings](search-console-settings.md), section 11) before
reading Arabic impressions on an English page as proof the Arabic page
is not needed or works. Arabic is written, never machine translated.

## Translation versus localisation: rule

Machine translation to create pages at scale without review is a risk:
Google's spam policies name scaled content abuse and mention translating
as an obfuscation technique where users get little value. [S26] So
Arabic pages are written, never machine translated, pass the
gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`) and carry local
substance; decline mass automated translation of a catalogue.

## Decision points

- Only a partial Arabic site exists (Rimal): do not hreflang pages that
  do not exist; link only complete pairs and avoid empty Arabic URLs.
- Arabic demand is mostly in Latin letters ("arabizi") or English terms:
  check both before building Arabic pages ([UAE](../uae.md)).
- If Arabic search volume for the sector is small, an English page
  with a link to a single Arabic overview can be the right size
  [judgment].

## Failure modes

- hreflang without return links, or pointing to redirected URLs.
  Detect: crawler hreflang report.
- Arabic titles in English text boxes; mirrored punctuation. Detect:
  `site_look`; snippet preview by the client's team.
- Both languages on one URL with toggle. Detect: one URL, two
  languages in the rendered text.


## Settings read from Google, 2026-12-14

- Language versions: separate URLs per language with hreflang; HTML,
  header and sitemap annotations are equivalent; each version lists all
  versions including itself; `x-default` covers unlisted languages
  [S14053].
- Googlebot sends no Accept-Language and its default IPs appear US-
  based, so a single URL that switches by header, cookie or IP shows one
  language to the crawler; keep a visible switcher and no forced
  redirect [S14028].
- Titles are shown in the page's script; do not transliterate [S14069].
- Machine translation to build many pages without value is scaled
  content abuse [S14057].

## Advanced methods

1. Pair table. One row per page pair with both URLs, status, canonical,
   hreflang return, language tag, and the last review date of both
   texts; a missing return is a defect.
2. Sitemap-based hreflang for large sites: one entry per URL with the
   full set of alternates, generated from the CMS pairing field, not
   typed.
3. Language parity score: percentage of money pages with a reviewed twin;
   publish only pairs that are complete.
4. Query-language reports: Search Console filtered by country UAE and
   script of the query; compare clicks to the page language.
5. Switcher test: the switcher links to the equivalent page, not the
   home page, on every template.
6. Mixed-language blocks: names, prices and addresses kept identical
   across languages; checked by script.

## Choosing

- Brief: all pages exist in both languages. Folders /ar/ and /en/ with
  hreflang in the sitemap.
- Brief: Arabic for top pages only. Pair the pages that exist; no empty
  Arabic URLs; add pairs as they ship.
- Brief: Arabic demand mostly in Latin letters. Test the English and
  mixed queries first; build Arabic only where demand shows.
- Brief: country-specific variants of one language. Out of scope for
  UAE-only work; say so and stop.

## Effort

Structure and hreflang audit 1 to 2 days; localised page 2 to 4 hours
for the SEO part, copy by the copywriter [judgment].
