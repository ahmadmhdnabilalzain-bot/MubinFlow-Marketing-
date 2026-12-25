# Structured data and redirect maps

Use when a `seo-change-set` asks for schema, canonicals or redirects, or
when a site is migrated. The seo-specialist decides what; you decide
how and prove it.

Verified: 2026-12-11

Map: for schema, read from "Structured data"; for breadcrumbs, social
preview, URL naming and the slash policy, "Breadcrumbs and social
preview"; for moves, "Redirect map" and "Changing the URL pattern";
for hreflang, "Repairing hreflang".

## Structured data

1. Write JSON-LD, Google's recommended format, in the head or body.
   Microdata and RDFa are also supported. [S134]
2. Mark up only what a visitor can see on the page, and keep the
   values identical to the visible text. Invisible or fake markup risks
   a manual action. [S134]
3. Pick the most specific type. For a local business, `name` and
   `address` are required; add `telephone`, `url`, `geo`,
   `openingHoursSpecification` and `priceRange`. [S36]
4. Do not add review stars from a site's own ratings or a third-party
   widget for LocalBusiness or Organization pages: that markup is
   ineligible for star results. [S135]
5. FAQ rich results stopped appearing from 7 May 2026 and Google
   removed the documentation in June 2026; do not promise FAQ
   rich results, though FAQ content may still help readers. [S133]
6. Test with the Rich Results Test and the page's rendered HTML. A
   pass does not guarantee a rich result. [S36]

```html
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"MedicalClinic",
 "name":"Sahaab Skin Clinic","telephone":"+97140000000",
 "url":"https://sahaab.example/",
 "address":{"@type":"PostalAddress","addressLocality":"Dubai",
  "addressCountry":"AE"}}
</script>
```

Checked: parses as JSON; the type name and fields exist at
schema.org as of the check date. The phone is fictional. [judgment]

For a clinic, do not add medical claims in markup; Dr Reem's team must
approve all text first.

## Breadcrumbs and social preview

- BreadcrumbList on pages deeper than two levels. The list matches
  the visible trail, each item has a `position` from 1, and the last
  item is the page itself. A trail shows where the page sits in the
  site hierarchy. [S45904]
- Social preview, set in the head of every shareable page: `og:title`,
  `og:type`, `og:image` and `og:url` (the canonical URL) are the four
  properties the protocol requires. [S45800] Add `og:description` and
  `twitter:card` by convention [judgment]; the image is 1200 x 630 px
  [judgment], an original brand image with the page's own text, in the
  page's language.
- Check the tags in the rendered HTML, not the template; an Arabic
  page carries Arabic title and description, and its own image if the
  text sits in the picture. Done when each shareable URL shows title,
  image and description in a link preview from a read of the live page.

## URL naming and trailing slash

- Pick one trailing-slash policy per site, 301 the other form to it,
  and use the same form in the canonical, the sitemap and every
  internal link. [judgment]
- Names are short, lowercase, readable words rather than ID numbers,
  in the language of the page, with hyphens between words. [S45909]
  No keyword stuffing: one clear phrase, no repeated terms.
- Thin or duplicate pages get `noindex` or a merge into the better
  page, not more pages made to catch near queries. [S45905]

## Redirect map

Input: a list of old URLs and new URLs from the seo-specialist.

1. Crawl the old site first and export every URL that returns 200, has
   traffic in analytics, or has backlinks. Done when the list is stored
   with the date.
2. Map each old URL to the closest new page on meaning, one to one. Done
   when every row has a target that returns 200.
3. Use permanent redirects (301 or 308) for moved pages; 302, 303 and
   307 keep the old URL as the one shown. Prefer server-side redirects;
   JavaScript redirects are the last resort. [S136]
4. Collapse chains: A to B to C becomes A to C. Done when a crawl of
   the old list shows exactly one hop. [judgment] (Google's page does
   not discuss chains.)
5. Do not redirect everything to the home page; it is read as a poor
   match. Use a helpful 404 or the nearest category. [judgment]
6. Test on staging with the whole list, then on live within an hour of
   release. Done when no row is 404 or loops.
7. Keep the map for at least 12 months. [judgment]

## Canonicals, robots, sitemaps, hreflang

- Redirects and `rel=canonical` are strong signals for the preferred
  URL; the sitemap is weak. Use absolute URLs. Do not use robots.txt
  or noindex to choose a canonical. [S137]
- robots.txt controls crawling, not indexing. A page you want out of
  results needs `noindex`, and a disallowed page cannot show its
  `noindex` to the crawler; so never combine the two for the same URL.
  [S138]
- Sitemap files: 50,000 URLs or 50 MB uncompressed each; split with a
  sitemap index beyond. [S139]
- Arabic and English pages: reciprocal hreflang with self-reference,
  `x-default` ([rule](../playbooks/bilingual-rtl-pages.md)), fully
  qualified URLs, language first then region (`en`, `ar`, `ar-AE`).
  One-sided hreflang is ignored. [S140]
- Paid-only landing pages: `noindex` unless the seo-specialist wants them
  ranked. [judgment]
- Ensure links use `<a href>` and meaningful status codes; important
  content must be in the initial HTML or rendered reliably. [S141]
- Mobile and desktop versions must carry the same primary content,
  structured data and robots rules. [S142]

## Many old URLs to one new URL

Where several old pages are merged into one (three area pages become
one guide), each old URL gets its own redirect to that one new URL.
Method: list the old URLs with traffic and links; check that the new
page answers what each old one did; if not, send that old URL to the
nearer page. One hop each, never to the home page, never in a chain.
The new page carries a self-referencing canonical and its hreflang
pair; each language merges within itself (an Arabic old URL goes to
the Arabic new one). Write the group in the exceptions table: old
URLs, the new URL, the reason, the date. Done when every old URL in
the group returns 301 to the new URL and the crawl passes. [S209]
[judgment]

## Changing the URL pattern

Rule: a new URL pattern is a second variable. Google advises changing
one thing at a time and moving only as much as the plan can monitor.
[S209] So the default is to keep the old pattern on the new build, or
move the pattern as its own later step. A client who insists accepts
the risk in writing, countersigned by the performance-lead, with the
rollback and the numbers below. [judgment]

Size the risk before asking: organic visits a day x expected dip x
days to recover. Example: 38,000 x 20 % x 21 days = 159,600 lost
visits; at 41 % of leads from search, that is a large share of a
month's leads. The figures are illustrative; use the client's own.

If the pattern changes, handle it in rules, not by hand:
1. Write the pattern as a rule with captures: old
   `/en/{type}/{area}/` to new `/{city}/{area}/en/`. Check the old and
   new slugs of every area; a renamed area breaks a pure rule.
2. Keep an exceptions table for renames, merges and removals, read
   before the rule. A removed page returns 404 or 410, not the home
   page. [S209]
3. One hop only: rules point at the final URL. Google follows long
   chains but the standard here is one hop. [S209]
4. Test by crawling the whole old URL list against the new site. Pass:
   100 % reach a 200 after one hop, zero 404s on pages with traffic
   or links, canonicals self-referencing on the new URL.
5. Update sitemaps, internal links, canonicals and hreflang to the new
   URLs, and keep the redirects at least a year. [S209]
Done when the crawl report is stored with the date.

## Repairing hreflang

Symptoms in a report such as 600 bad pairs come from a few causes.
1. Crawl every URL and export its alternates: the page, each alternate
   it names, the code, and whether the alternate names the page back.
2. Classify: missing return tag; no self-reference; alternate is a
   redirect, a 404 or `noindex`; wrong code (`en-UK`, `ar-ae` with the
   wrong order, `arabic`); alternate points at the home page.
3. Fix at the source. Generate every set from one table that holds
   each page's English and Arabic twin, so the tags cannot drift; do
   not edit by hand. A page with no twin carries a self-reference
   only; never point to an unrelated page. [S140]
4. Sets are reciprocal, fully qualified, language first then region,
   with `x-default` where a chooser exists. [S140]
5. Test: re-crawl; every alternate returns 200, names the page back,
   and is the canonical. Done when the error count is zero in the
   crawl, then tell the client which Search Console report to read (4rz).
6. After a migration the sets use the new URLs, not the old redirect
   sources. [S209]

## When the standard move is wrong

- A migration on a day with a campaign running: freeze ads or point
  them to the new URLs first; a redirect adds latency to every click.
- Schema duplicated by the SEO plugin and your hand-written block:
  one source only; disable one.

## Failure modes

- Redirect rule too broad (regex swallows the checkout). Test the paid
  and checkout paths after each rule.
- Trailing-slash and `www` variants forgotten: both forms answer 200
  instead of one redirecting.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
