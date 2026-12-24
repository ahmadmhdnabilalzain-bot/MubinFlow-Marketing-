# Framework: site architecture and internal linking

Verified: 2026-12-14.

Use when: judging how a site is organised, adding pages, or deciding
which pages get internal links. Not for: URL changes on a live site
without the [migration playbook](../playbooks/migration-protection.md).

## Principles

1. Architecture mirrors how customers choose, not the org chart. Group
   by need (service, problem, product type), then by detail.
2. Every page worth ranking is reachable through crawlable `<a href>`
   links from a page that is itself linked from the home page or main
   navigation. Links that need a click handler or sit behind a search
   box are not reliable for discovery. [S14027]
3. Depth: money pages within three clicks of the home page [judgment].
   Depth is a proxy: what matters is the number and prominence of internal
   links a page receives.
4. One category or service page per commercial intent; supporting
   articles link up to it, not sideways into competing pages.
5. The URL reflects the hierarchy where it helps users; it need not
   contain every folder. Use readable words and hyphens; keep one case:
   Google treats URLs as case sensitive, prefers hyphens to separate
   words and readable words to long ID numbers, and asks for percent
   encoding of non-ASCII characters in `href` values, which matters for
   Arabic slugs [S17045].

## What a crawlable link is (Google, read 2026-12-14)

- Google reliably follows `<a>` elements with an `href`. A `span`
  with a click handler, an `onclick` only anchor, or a
  `javascript:` href may not be followed [S12210].
- Links inserted by JavaScript are fine if they are real anchors
  with `href`; confirm the anchor text in the rendered HTML with URL
  Inspection [S12210].
- An empty anchor, or an image link with empty `alt`, gives no anchor
  text; the image's `alt` serves as the anchor [S12210].
- Anchor text: descriptive, short, natural. "Click here" and "read
  more" waste the signal; so does a whole sentence [S12210].
- Test: read only the anchors out of context; each should say what
  the target page is about [S12210].

## How to audit it

1. Crawl and export internal inlink counts and click depth.
2. List the top 20 pages by business value (revenue, leads, margin);
   write beside each its inlinks, depth and clicks last 3 months. Done
   when you can say which valuable pages are starved.
3. Find orphans: URLs in the sitemap or analytics that the crawl never
   reaches by links.
4. Check anchors: descriptive text pointing to a page, varied naturally;
   avoid "click here" and avoid identical keyword anchors sitewide.
5. Check navigation: labels use the words customers use (in both
   languages), mega-menus link to indexable pages, not to script actions.

## Linking rules for the change set

- Add contextual links in body copy from relevant, already-linked pages
  to the target; a link inside content, near related text, beats a
  footer link [judgment].
- The header of a site we build holds three or four links (4jg); more
  go in hub pages and the footer. A page with hundreds of links dilutes
  each one [judgment].
- Breadcrumbs on all pages below the home page, as HTML links, with
  BreadcrumbList markup ([structured data](structured-data.md)).
- Related-items modules must be crawlable HTML in the rendered page.
- Do not use `nofollow` on internal links to sculpt equity; fix the link
  set instead [judgment].
- Hub and spoke: a hub page for a topic links to every spoke; each spoke
  links back to the hub and to two or three siblings where the reader
  would go next ([clusters](clusters-eeat.md)).

## Redirects and links

After any URL change, update internal links to the final URL; a link to
a redirecting URL wastes a hop, and linking to duplicates works against
the canonical you chose. [S14020][S17041]

## Choosing the structure

- Brief: service firm with 10 to 30 pages. Flat: home, services,
  locations, proof, contact; three or four in the header, every page
  within two clicks of home. Why not deep silos: nothing to organise.
- Brief: shop with 500 or more products. Category hierarchy up to
  three levels, facets governed ([facets](duplicates-facets.md)),
  breadcrumbs on every page. Why not tag pages for everything: crawl
  waste.
- Brief: bilingual site. Mirror the structure in both languages with
  one URL per page per language; the switcher links the equivalent
  page ([hreflang](../playbooks/hreflang-pairs.md)).
- Brief: content-led site with 100 or more articles. Hub and spoke by
  topic; hub pages hold the money links.
- Brief: legacy site, many orphans. Link or retire before adding
  pages ([pruning](pruning-consolidation.md)).

## Failure modes

- Beautiful navigation, no links in content. Detect: top pages have
  fewer than 5 contextual inlinks.
- A single page (often the home page) holds almost all external links
  and passes few to inner pages. Detect: inlink graph in the crawler and
  links report in Search Console. Fix: link from the home page and hub
  pages to the money pages in the first screen.
- Faceted links exposing thousands of low-value URLs
  ([facets](duplicates-facets.md)).
- Orphaned new content: published, in the sitemap, never linked. Add a
  link step to every content brief.

## Worked mini-example

Daleel Home Care has one AC servicing page and Abu Dhabi and Al Ain
sub-pages found only in the footer. The crawl shows the AC page has 4
inlinks and sits 3 clicks deep. Change: make "AC servicing" one of the main
menu's three or four links, link it from 12 blog and FAQ pages in body
copy, add a city switcher block on the service page. Target: the page
receives at least 20 contextual inlinks and is one click from the home
page. Measure impressions on the cluster at 6 weeks, with the change
logged.
