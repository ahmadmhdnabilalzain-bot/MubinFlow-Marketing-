# URL design with Arabic slugs

Use when a bilingual site chooses its URL pattern, when a developer asks
"Arabic or transliterated slugs", or when copied Arabic URLs show as long
percent strings.

Verified: 2026-12-14. The gate runs: `scripts/check-url-design.mjs`.

Decision rule: put the audience's language in the URL, keep it stable,
percent-encode non-ASCII characters in every link, and use one form per
page.

Map: what Google says from "Rules"; options from "Slug options"; build
from "Build"; checks from "Check"; choice from "Choosing".

## Rules

- Use words in the audience's language, transliterated where that is
  how people write it. [S9503]
- Non-ASCII characters should be percent-encoded in links. Google's own
  example encodes an Arabic path as `/%D9%86%D8%B9%D9%86%D8%A7%D8%B9/...`
  and marks the raw Arabic form as not recommended. [S9503]
- URLs follow IETF STD 66 and are case sensitive; keep one case.
  [S9503]
- Hyphens separate words, not underscores. [S9503]
- No fragments to change content; use the History API. [S9503]
- Keep parameters few. [S9503]

## Slug options

1. Arabic words, percent-encoded in the `href`: fits Arabic-first
   searchers and sharing in Arabic; browsers show the readable form.
2. Transliterated Latin (for example `/ar/dalil-adawiya`): fits teams
   that must read and type URLs; weaker for Arabic readers who do not
   recognise the spelling.
3. English slug on the Arabic page: easiest to run; weakest for the
   language match [judgment].
4. Numeric ids only: avoid; no words, no meaning. [S9503]

## Build

1. Choose one pattern per language folder (`/ar/`, `/en/`; see
   `../../playbooks/multilingual-seo.md`) and write it in the style guide.
2. Slug from the page's main term, lower case, hyphens, no diacritics
   (tashkeel), no punctuation, no stop words that add nothing
   [judgment]. Normalise Arabic letter variants as the team normalises
   them in search work (see
   `../../frameworks/arabic-english-search-craft.md`).
3. The CMS stores the decoded slug and writes the encoded form into
   `href`, sitemaps, canonical and hreflang. Same string in all four.
4. Redirect any variant (raw, mixed case, old slug) with a single 301 to
   the chosen form (see `../../playbooks/site-move-redirects.md`).
5. Share links: test in messaging apps; long encoded strings are fine
   for machines, so offer a short link for printed material [judgment].

Trap: canonical in the raw Arabic form while `href` uses encoded form;
the same page then appears under two strings. Check with the script.

## Check

The web-developer runs it on the URL list (you have no shell):

```
skills/seo-specialist/scripts/check-url-design.mjs urls.json
```

It flags raw non-ASCII, mixed case, underscores and fragments.
Confirm the canonical, hreflang and sitemap strings match with a crawl
([crawler reference](screaming-frog-reference.md)).

## Choosing

- Encoded Arabic slugs: fit Arabic-first brands and local services;
  do not fit a team with no tool that decodes for editing.
- Transliterated slugs: fit mixed teams and print links; do not fit
  clients whose audience searches only in Arabic script.
- English slugs on both: fit international catalogues with English
  product names; do not fit local-language content marketing.
- Changing slug style on a live site: fits only with a redirect map and
  a reason beyond taste; a risk otherwise.
