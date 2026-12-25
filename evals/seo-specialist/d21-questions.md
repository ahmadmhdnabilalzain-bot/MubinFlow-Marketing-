# Questions D21 part 1: SEO depth, indexing to tooling

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1 (expert)
How many example URLs does the Page indexing report list per reason?

Expected: At most 1,000, and not always all URLs even below that;
  count by template from the crawl.

File: seo-specialist/frameworks/indexing-triage.md

### Q2 (expert)
What does "Validate fix" check, and what makes it fail?

Expected: Only known affected URLs; one remaining instance fails it;
  takes about two weeks or more; do not press again until it ends.

File: seo-specialist/frameworks/indexing-triage.md

### Q3 (selection)
A 300-page information site shows odd statuses. Use the report?

Expected: No. Under about 500 pages use site: searches and URL
  Inspection on the money pages; the report adds noise.

File: seo-specialist/frameworks/indexing-triage.md

### Q4 (expert)
Difference between "Duplicate without user-selected canonical" and
"Duplicate, Google chose different canonical than user"?

Expected: First: none declared. Second: one declared and Google
  disagreed. Source is Website for both.

File: seo-specialist/frameworks/indexing-triage.md

### Q5 (expert)
Why is the Search Console API an incomplete query set for a big site?

Expected: At most 50,000 rows a day per search type, sorted by
  clicks; page with startRow in steps of 25,000; omit page and query
  dimensions for totals.

File: seo-specialist/frameworks/kpis-share-of-search.md

### Q6 (selection)
A lead-gen firm with 80 brand searches a month asks for share of
search. What do you lead with?

Expected: Organic leads and non-brand clicks; share of search is
  noise at that volume.

File: seo-specialist/frameworks/kpis-share-of-search.md

### Q7 (expert)
How many terms can one Trends comparison hold, and why use one pull?

Expected: 8 groups of up to 50 terms; the 0 to 100 scale is shared
  only inside one pull.

File: seo-specialist/frameworks/kpis-share-of-search.md

### Q8 (expert)
Which redirect codes are strong and weak signals, and how many hops
does Googlebot follow?

Expected: 301 and 308 strong; 302 and 307 weak; up to 10 hops; the
  Inspection tool follows none.

File: seo-specialist/playbooks/read-site-audit.md

### Q9 (selection)
A 40-row audit shows 38 rows from one template. How to write the fix
list?

Expected: One cause row with the template, count and one example;
  rank by clicks touched.

File: seo-specialist/playbooks/read-site-audit.md

### Q10 (expert)
What makes a page a soft 404 in Search Console?

Expected: A 2xx answer with an empty page or an error message.

File: seo-specialist/playbooks/read-site-audit.md

### Q11 (expert)
What does Keyword Planner "competition" measure?

Expected: Advertisers showing on the keyword relative to all
  keywords; not organic difficulty.

File: seo-specialist/playbooks/keyword-competitor-data.md

### Q12 (selection)
Site with 12 months of traffic wants a keyword list. Which source
first?

Expected: Search Console queries, then Planner for gaps; estimates
  do not beat real queries.

File: seo-specialist/playbooks/keyword-competitor-data.md

### Q13 (expert)
Why must Arabic and English volumes of the same need not be added?

Expected: One person may search both ways; run separate lists and
  map pairs by intent.

File: seo-specialist/playbooks/keyword-competitor-data.md

### Q14 (expert)
State the robots file size limit, cache time and last-good-copy rule.

Expected: 500 KiB; cached up to 24 hours; last good copy for up to 30
  days on fetch errors.

File: seo-specialist/playbooks/seo-tool-build.md

### Q15 (selection)
A bilingual site in /ar/ and /en/ folders: which properties?

Expected: A Domain property plus URL-prefix properties per folder,
  for per-language sitemaps and reports.

File: seo-specialist/playbooks/seo-tool-build.md

### Q16 (expert)
Which sitemap fields does Google ignore?

Expected: priority and changefreq; lastmod only if consistently
  accurate. Limit 50 MB or 50,000 URLs a file.

File: seo-specialist/playbooks/seo-tool-build.md

### Q17 (expert)
Does a robots Disallow keep a page out of results?

Expected: No. It stops crawling, not indexing; use noindex or
  password protection.

File: seo-specialist/playbooks/assess-from-outside.md

### Q18 (selection)
Pre-sales brief, one hour, no access, client wants traffic numbers.

Expected: Steps 1 to 6, three opportunities, no traffic figure; say
  what access would give it.

File: seo-specialist/playbooks/assess-from-outside.md

### Q19 (expert)
A sitemap shows the same lastmod on every URL. What does it mean?

Expected: It is unmaintained and Google may stop trusting lastmod.

File: seo-specialist/playbooks/assess-from-outside.md

### Q20 (expert)
What does a Domain property need, and do we ask for DNS access?

Expected: DNS verification; we ask for no DNS change: Connect button or a
  screenshot.

File: seo-specialist/playbooks/first-90-days.md

### Q21 (selection)
A site with a live noindex fault and a keyword map request: order?

Expected: Fix the emergency in days 1 to 14; map after; authority
  work waits.

File: seo-specialist/playbooks/first-90-days.md

### Q22 (expert)
Why can a fix shipped on day 70 fail to show confirmed at day 90?

Expected: Validation takes about two weeks or longer.

File: seo-specialist/playbooks/first-90-days.md

### Q23 (expert)
How is the floor under a budget cut sized?

Expected: Monitoring + blocker minimum + reporting in hours from the
  last 3 months of log, plus a reserve.

File: seo-specialist/frameworks/scope-under-a-cut.md

### Q24 (selection)
The cut is below the floor and the client wants the same results.

Expected: Say only holding position is viable, escalate, no discount,
  set a checkpoint with restore triggers.

File: seo-specialist/frameworks/scope-under-a-cut.md

### Q25 (expert)
Why not set a checkpoint at 25 days for an indexing fix?

Expected: Validation takes about two weeks or more; it cannot confirm.

File: seo-specialist/frameworks/scope-under-a-cut.md

### Q26 (expert)
What local-ranking fixes does Google's profile help page list?

Expected: Verify; complete accurate address, hours, category and
  extras like parking or Wi-Fi.

File: seo-specialist/library/examples/seo-tooling-cafe.md

### Q27 (selection)
A cafe chain with 15 branches uses the cafe plan. Right?

Expected: No; use the multi-location playbook, branch pages and one
  profile each.

File: seo-specialist/library/examples/seo-tooling-cafe.md

### Q28 (expert)
When is "Crawled - currently not indexed" not a fault?

Expected: Google does not index every page; judge by template and
  clicks.

File: seo-specialist/library/examples/seo-tooling-home-services.md

### Q29 (selection)
2,400 area pages: how to split sitemaps and why?

Expected: By template (one file is allowed) so the report filters per
  template.

File: seo-specialist/library/examples/seo-tooling-home-services.md

### Q30 (expert)
A booking page returns 200 with an empty form shell. Status?

Expected: Reported as a soft 404.

File: seo-specialist/library/examples/seo-tooling-clinic.md

### Q31 (selection)
Clinic with raw HTML containing booking text. Next step?

Expected: Drop the JavaScript crawl; check canonicals and links.

File: seo-specialist/library/examples/seo-tooling-clinic.md
