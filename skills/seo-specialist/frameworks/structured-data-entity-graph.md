# Framework: structured data as an entity graph

Verified: 2026-12-10.

Use when: a site needs more than one markup block per page: brand,
people, services, products and articles that should resolve to the same
entities everywhere. Read [structured data](structured-data.md) first
for which types earn rich results. Not for: expecting a ranking lift;
Google lists no special markup for its AI features. [S30]

## What a senior does

Treat markup as a small database the site publishes: one node per real
thing, one stable identifier per node, every page pointing at the same
nodes. Search engines and AI systems then read the same facts on every
URL, and conflicts (two names, two addresses) show up in testing, not
in an answer.

## The method

1. Inventory the entities the site is about: the organisation, the
   website, each location, each person who writes or practises, each
   service or product line, each article. Done when each has one row in
   a sheet with its visible page.
2. Give each entity a stable `@id`: a URL on the client's domain with
   a fragment, for example `https://tharwaadvisory.example/#org`. An
   `@id` is a node identifier in JSON-LD, so other nodes can point at
   it with `{"@id": "..."}` instead of repeating the facts. [S138]
   Never change an `@id` once live; never reuse one for two things.
3. Choose the type for each node from the types Google reads [S60][S64]
   and the wider schema.org vocabulary [S139]: `Organization` (or a
   subtype such as `LocalBusiness`), `WebSite`, `WebPage`, `Person`,
   `Article`, `Product`, `Service`, `Offer`, `BreadcrumbList`.
   Prefer the most specific subtype that is true.
4. Put the graph in one `@graph` array per page, in JSON-LD in the
   page source. [S59][S138] Link: the page's `WebPage` `isPartOf` the
   `WebSite`; `publisher` points at the organisation `@id`; an
   `Article`'s `author` points at a `Person` `@id`; a `Product`'s
   `brand` points at the organisation.
5. Fill the organisation node fully, from facts the client confirms:
   `name`, `alternateName` (the other-script name), `legalName`, `url`,
   `logo`, `sameAs` (official profiles only), `address`, `telephone`,
   and identifiers where they exist (`vatID`, `iso6523Code`, `duns`).
   [S64] Done when each value matches the Business Profile and the
   site footer character for character.
6. Map each property to a CMS field; never type per page on a large
   site. Where a value is not on the page, do not mark it up. [S59]
7. Test: Rich Results Test and URL Inspection for the rendered markup;
   the schema.org validator for vocabulary errors
   [unverified: validator not read]; a crawler's custom extraction for
   the whole site (the `@id` set must be small and stable). Done when
   five URLs per template, one Arabic, pass and the extracted
   `@id` count matches the inventory.
8. Monitor: enhancement reports in Search Console within a week of
   release; a monthly crawl diff of the `@id` set. Drift after a theme
   or plugin update is the usual failure. [judgment]

## Dates

Use `datePublished` and `dateModified` in ISO 8601 with a time zone
(UAE is `+04:00`), matching a visible date; change `dateModified` only
for a real edit; never future-date. [S128]

## Arabic and English

- One organisation `@id` for both languages; the Arabic page carries
  the same node with `name` in Arabic and the English name in
  `alternateName`. Set `inLanguage` on `WebPage` and `Article`.
- Each language page marks up its own text, not a translation.
- Arabic strings must be UTF-8, not escaped incorrectly; sample one
  Arabic page per template. [S59]

## What this does and does not do for AI answers

Google says no special markup, file or text is needed for its AI
features; the page must be indexed and eligible for a snippet. [S30]
So sell consistency, not magic: a clean graph removes ambiguity about
who the entity is and lets any parser read facts without guessing,
which supports [ai-search](../../ai-search/SKILL.md) entity work
[judgment]. Say so to the client; promise no citation.

## UAE specifics

- Regulated names and credentials (a doctor's title, a tax adviser's
  licence) go in markup only after the client's expert and the
  [compliance](../../compliance/SKILL.md) pack allow them on the page.
- Publish a trade licence number only if the client already shows it
  on the page; do not add one to markup alone.
- Emirate and area in `address`; phone in international format
  (`+971`).
- Ramadan and holiday hours: update `openingHoursSpecification` with
  the client's confirmed dates [judgment].

## Failure modes

- Two `Organization` nodes with different `@id` or names (plugin stack
  plus theme). Detect: extraction shows two; keep one source.
- `@id` that includes a changing path or tracking parameter. Detect:
  the `@id` set changes between crawls.
- `sameAs` pointing at a profile the client does not control. Detect:
  manual check of each URL.
- Markup richer than the page (offers or ratings not visible). Detect:
  compare extraction with rendered text. [S59]
- Author `Person` nodes with invented credentials. Never do this.

## Worked mini-example: Tharwa Advisory

Nodes: `#org` (Organization, `alternateName` in Arabic, `sameAs` the
LinkedIn company page), `#website`, `#hessa` (Person, managing partner,
the author of tax articles), one `Service` node per service (VAT
filing, corporate tax registration). A VAT guide page emits `WebPage`,
`Article` (author `#hessa`, publisher `#org`, dated `+04:00`) and
`BreadcrumbList`. Acceptance: a crawl extraction shows four stable
`@id` values on 100 per cent of pages that should carry them, and the
dates match the visible "Last reviewed" line.
