# Questions L6 part 2: seo-specialist, local and technical recipes

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q23
Does Google use rel next and rel prev?

Expected: No, it no longer does; other engines may, so leaving them is
  harmless.

File: library/l6/pagination-and-urls.md

### Q24 (expert)
Page 2 of a list canonicalises to page 1. Verdict?

Expected: Wrong; each paginated page gets its own canonical, or its items
  may be missed.

File: library/l6/pagination-and-urls.md

### Q25
Why are fragment page numbers a fault?

Expected: Google ignores fragments, so it may think it has seen the page and
  not follow the link.

File: library/l6/pagination-and-urls.md

### Q26
How should an Arabic slug appear in an href?

Expected: Percent-encoded; Google's example marks the raw Arabic form as not
  recommended.

File: library/l6/arabic-url-design.md

### Q27 (expert)
Canonical is raw Arabic while the href is encoded. What goes wrong?

Expected: The same page shows under two strings; use one encoded form in
  href, canonical, sitemap and hreflang.

File: library/l6/arabic-url-design.md

### Q28
Why do CSS background images not appear in image search?

Expected: Google indexes images in img src, also inside picture, and does
  not index CSS images.

File: library/l6/image-font-script-recipes.md

### Q29 (expert)
Which font setting avoids layout jank most effectively?

Expected: Preload with font-display: optional.

File: library/l6/image-font-script-recipes.md

### Q30 (expert)
A phone menu loads its links on tap. Consequence?

Expected: Google does not tap, so the links and pages behind them lose
  discovery; render the links in the HTML.

File: library/l6/mobile-first-parity.md

### Q31
Different image URLs on mobile and desktop: effect?

Expected: A temporary image traffic loss while the new URLs build history;
  use the same URLs.

File: library/l6/mobile-first-parity.md

### Q32 (expert)
Which caching headers do Google's crawlers support?

Expected: ETag with If-None-Match and Last-Modified with If-Modified-Since;
  ETag wins if both; other directives are not supported.

File: library/l6/edge-seo.md

### Q33
Which four Open Graph properties are required?

Expected: og:title, og:type, og:image and og:url.

File: library/l6/open-graph-and-sharing.md

### Q34
Why not trust the free crawl on a 6,000-page store?

Expected: It stops at 500 URLs, so it is a sample, not the site.

File: library/l6/screaming-frog-reference.md

### Q35 (expert)
What is the order of checks and why?

Expected: Raw HTML, rendered page, network, markup test, URL Inspection;
  stop at the first stage showing the fault.

File: library/l6/devtools-rich-results-workflow.md

### Q36 (selection)
A clinic with one Sharjah address wants Dubai rankings. Choose the approach.

Expected: Be honest about address and service area; add a second real
  location or non-local channels; no virtual office.

File: library/l6/local-pack-and-citations.md

### Q37 (selection)
A shop has a 12,000-item category list and a proposal for infinite scroll.
  Choose.

Expected: Numbered or paged URLs with real links; infinite scroll only with
  paged URLs behind it; not view all.

File: library/l6/pagination-and-urls.md

### Q38 (selection)
A store has 40 branches with changing hours. Manual audit or listings tool?

Expected: A listings tool (needs the owner) with the multi-location
  playbook; manual audit fits one to five.

File: library/l6/uae-citation-directories.md

### Q39 (selection)
A new bilingual site must choose slugs for Arabic readers. Which option and
  why not the others?

Expected: Encoded Arabic slugs per language folder; not English slugs on
  both, which weaken language match.

File: library/l6/arabic-url-design.md

### Q40 (selection)
A page cannot be edited and needs a header change. Origin or edge?

Expected: Edge rule with an owner and a test URL; origin fits sites with
  server access.

File: library/l6/edge-seo.md

### Q41 (selection)
Brand headline must show the brand font; layout is stable otherwise. Which
  font-display?

Expected: swap; optional fits pages where shift hurts more than brand
  fidelity.

File: library/l6/image-font-script-recipes.md

### Q42 (selection)
A vendor offers 100 UAE citations for a flat fee. Choose.

Expected: Decline; fix the three or four sources that feed maps by hand.

File: library/l6/uae-citation-directories.md

### Q43 (selection)
Which to track a launch week: daily tracker or Search Console position?

Expected: Daily fixed-sample tracker for the week; Search Console position
  for trends, not exact rank.

File: library/l6/rank-tracking-design.md

### Q44 (selection)
A legacy m. site cannot be rebuilt yet. What now?

Expected: Fix parity point by point on both hosts and annotate versions;
  responsive is for new work.

File: library/l6/mobile-first-parity.md

### Q45 (selection)
A tiny shop wants a Discover plan. Choose.

Expected: Search-first content with strong images; Discover is supplemental
  and cannot be planned.

File: library/l6/discover-and-news.md
