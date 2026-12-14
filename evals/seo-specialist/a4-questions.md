# Questions (fix wave A4): seo-specialist

Same rules as the other question files. Each answer sits in the named
file; "File" ends with the line number to read from.

### Q1
An expired package page must stay open for customers for 30 days. Which
state does Google see meanwhile, and what is wrong with a 404?

Expected: Live with `noindex` in the original HTML, crawlable, out of the
sitemap; a 404 breaks the URLs customers still use.

File: skills/seo-specialist/frameworks/pruning-consolidation.md 1

### Q2
The notice period is 30 days, the release takes 3 days. How long does the
removal take?

Expected: About 31 days: every clock starts on day 0 and the end date is
the longest clock, not the sum.

File: skills/seo-specialist/frameworks/pruning-consolidation.md 1

### Q3
Can the URL Inspection API test whether a live URL is indexable?

Expected: No. It returns the indexed version only; the live test is by
hand. Quota 2,000 a day and 600 a minute per site.

File: skills/seo-specialist/playbooks/search-console-settings.md 1

### Q4
A crawl plan for a client-rendered site: what must it state?

Expected: Routes, seconds per URL from a pilot, threads, hours, and the
2MB per-resource limit Google applies.

File: skills/seo-specialist/playbooks/crawl-audit-settings.md 1

### Q5
How are hours Saturday 18:00 to Sunday 03:00 written in structured data?

Expected: One OpeningHoursSpecification on Saturday, opens 18:00, closes
03:00; 24 hours is 00:00 to 23:59.

File: skills/seo-specialist/frameworks/structured-data.md 1

### Q6
Does Search Console's translated-result filter cover Arabic?

Expected: Yes; Google may translate title and snippet into 21 languages
including Arabic; measure with the Search appearance filter.

File: skills/seo-specialist/playbooks/search-console-settings.md 1

### Q7
A campaign's search impression share reads 0.0999 for four weeks, then
0.31. What do you report?

Expected: From below 10% to 31%: 0.0999 is a floor for any value under
0.1, so "at least three times", not exactly.

File: skills/seo-specialist/frameworks/kpis-share-of-search.md 1
