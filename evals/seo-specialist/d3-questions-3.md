# Questions D3 part 3: expert and selection depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1 (expert)
Name five sources Google uses to build a title link.

Expected: Title element, H1 or main visual title, og:title, prominent text,
  anchors to the page, WebSite data.

File: seo-specialist/frameworks/titles-media.md

### Q2 (expert)
Which title faults trigger a rewrite?

Expected: Half-empty, obsolete or boilerplate titles, and a script different
  from the page.

File: seo-specialist/frameworks/titles-media.md

### Q3 (expert)
Which links does Google reliably follow, and what gives no anchor text?

Expected: a elements with href; empty anchors and image links with empty alt
  give none.

File: seo-specialist/frameworks/architecture-linking.md

### Q4 (expert)
A JS menu uses span with click handlers. Consequence and fix?

Expected: Links may not be followed; use real a href elements and check
  rendered HTML in URL Inspection.

File: seo-specialist/frameworks/architecture-linking.md

### Q5 (expert)
Which status codes does Google treat as not available, and which must not limit
  crawling?

Expected: 401, 403, 404 and 410 are not available; 401 and 403 must not be used
  to limit crawling.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q6 (expert)
Why not noindex plus a robots.txt block?

Expected: The bot cannot fetch the page to read the tag.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q7 (expert)
How do you opt out of featured snippets but keep regular ones?

Expected: Lower max-snippet stepwise; no minimum or guarantee.

File: seo-specialist/frameworks/search-intent-serp.md

### Q8 (expert)
If both nosnippet and data-nosnippet are present, which wins?

Expected: nosnippet; no snippets show.

File: seo-specialist/frameworks/search-intent-serp.md

### Q9 (expert)
What must each internal-link row in a change set list?

Expected: The a href target and descriptive anchor text.

File: seo-specialist/playbooks/on-page-change-set.md

### Q10 (expert)
State IndexNow's key length, batch size and scope rule.

Expected: 8 to 128 characters; 10,000 URLs per POST; a keyLocation file covers
  its folder only.

File: seo-specialist/playbooks/speed-schema-bing-tools.md

### Q11 (selection)
Google only client: IndexNow or sitemap?

Expected: Sitemap; Google does not use IndexNow.

File: seo-specialist/playbooks/speed-schema-bing-tools.md

### Q12
What does HTTP 200 mean on an IndexNow submission?

Expected: The URLs were received.

File: seo-specialist/playbooks/speed-schema-bing-tools.md

### Q13 (selection)
Page changed script from English to Arabic but title is English. What happens?

Expected: Google may rewrite it; write the title in the page's script.

File: seo-specialist/frameworks/titles-media.md

### Q14 (selection)
Mega-menu built from onclick spans on a shop. Rebuild or keep?

Expected: Rebuild as a href links; discovery of category pages is at risk.

File: seo-specialist/frameworks/architecture-linking.md

### Q15 (selection)
Gone-for-good product pages with no equivalent: code?

Expected: 410, or 404 when unsure; 301 only where an equivalent exists.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q16 (expert)
When does Google use sitemap lastmod, and what ignores?

Expected: Only if consistently verifiable; priority and changefreq are ignored.

File: ai-search/signposts.md

### Q17 (expert)
Limits of one sitemap?

Expected: 50,000 URLs or 50 MB uncompressed; use a sitemap index beyond.

File: ai-search/signposts.md

### Q18 (selection)
Where to put the IndexNow key file when only /catalog/ should be covered?

Expected: In /catalog/ with keyLocation; scope is that folder.

File: ai-search/signposts.md

### Q19 (expert)
Why can't a rewrite guarantee a featured snippet?

Expected: Google decides; a page cannot be marked and no minimum length is
  given.

File: ai-search/playbooks/snippet-format-test.md

### Q20 (selection)
Client wants out of featured snippets only. Control?

Expected: Stepwise lower max-snippet, tested; nosnippet would drop all snippets.

File: ai-search/playbooks/snippet-format-test.md

### Q21
Should lastmod be set to today on every build?

Expected: No; only the real edit date, or Google stops trusting it.

File: ai-search/signposts.md

### Q22 (expert)
Why does data-nosnippet suit a premium price table?

Expected: It hides only that part from snippets while the page stays indexed.

File: ai-search/crawlers-and-access.md

### Q23 (expert)
Which Google statements contradict paid GEO tips?

Expected: No chunking, AI rewriting, llms.txt or special schema needed; no
  ideal length.

File: ai-search/content-that-gets-cited.md

### Q24 (expert)
How do you use Compare mode in the AI report?

Expected: Compare recent and earlier periods; steady pages are durable, spikes
  are seasonal or news.

File: ai-search/measurement.md

### Q25 (expert)
Which Organization fields need a real registration?

Expected: vatID, taxID, iso6523Code, legalName; never invent them.

File: ai-search/entity-and-brand-signals.md

### Q26 (expert)
What must match across feed, page and checkout?

Expected: Price and currency, availability, and title; mismatches cause
  disapproval.

File: ai-search/shopping-and-local.md

### Q27 (expert)
Why keep the product id stable?

Expected: It is the unique key; changing it on update breaks history.

File: ai-search/shopping-and-local.md

### Q28 (expert)
Why can a booking widget in a canvas fail agents?

Expected: No DOM or accessibility tree labels to read.

File: ai-search/ai-agent-readiness.md

### Q29 (expert)
Give the check order when results are bad.

Expected: Fetch access, indexing and snippet eligibility, plain-text answer,
  entity consistency, then wording.

File: ai-search/how-ai-search-works.md

### Q30 (expert)
Why combine both fixes and a canonical check in one sample test?

Expected: A cross-language canonical can drop the Arabic page, so check
  canonicals with the tags.

File: seo-specialist/playbooks/hreflang-pairs.md

### Q31 (expert)
Why not move by language phase on a new domain?

Expected: Hreflang pairs would span two domains mid-move.

File: seo-specialist/playbooks/site-move-redirects.md
