# Questions (tool mastery T4): seo-specialist

Answer from the pack alone. Each shows the expected answer and file.
Sourced to vendor pages dated 2026-12-13. Questions marked (expert) are at
expert depth.

### Q1
A client has a Domain property and wants Crawl Stats. Is it available, and for
which properties is it not?

Expected: Yes. Crawl Stats exists only for root-level properties: a Domain
property or a root URL-prefix property. A property for `/ar/` has no report.

File: playbooks/search-console-settings.md 1, 8

### Q2
How do you verify a Domain property, and why does that matter for an agency?

Expected: DNS record only. The agency needs the client or their DNS host to add
it, so ask early and use a URL-prefix property meanwhile.

File: playbooks/search-console-settings.md 1

### Q3
What is the account limit on properties?

Expected: 1,000 properties per account.

File: playbooks/search-console-settings.md 1

### Q4
What are the search types in the Performance report and may you add them?

Expected: Web (text and multimodal), image, video and news. Do not total them;
they are different surfaces.

File: playbooks/search-console-settings.md 2

### Q5
When is hourly granularity available and what is its caveat?

Expected: Only in the 24-hour view, and the newest points are preliminary.

File: playbooks/search-console-settings.md 2

### Q6
How many rows does the interface export and how many can one API request return?

Expected: The interface exports 1,000 rows; one API request returns up to 25,000
rows, paged with startRow.

File: playbooks/search-console-settings.md 9

### Q7
What is the Search Console API per-site query limit, and what burns load quota
fastest?

Expected: 1,200 queries a minute per site and per user. Grouping or filtering by
page and query together over a long range burns load quota fastest.

File: playbooks/search-console-settings.md 9

### Q8
A URL redirects. What does URL Inspection show for it?

Expected: Results for the URL entered, not the redirect target; inspect the
target separately.

File: playbooks/search-console-settings.md 3

### Q9
Where do you read the Google-selected canonical, and can the live test predict
it?

Expected: In the indexed result under Page indexing. The live test cannot
predict it.

File: playbooks/search-console-settings.md 3

### Q10
What does the Removals tool do and for how long?

Expected: It hides a URL from results for about 180 days. It does not delete or
stop crawling; use 404, 410, noindex or a login for permanence.

File: playbooks/search-console-settings.md 7

### Q11
You fixed 400 URLs with one issue and one remains. What happens at Validate fix?

Expected: Validation stops when Google finds a remaining instance and it fails;
fix all first and click once.

File: playbooks/search-console-settings.md 5

### Q12
How do you speed validation for the key pages?

Expected: Submit a sitemap of only the key pages, filter the report to it, then
validate.

File: playbooks/search-console-settings.md 5

### Q13
Limits of a sitemap file and an index?

Expected: 50 MB uncompressed (and 50,000 URLs); an index lists sitemaps only,
not other indexes, with full URLs.

File: playbooks/search-console-settings.md 6

### Q14
What is the Screaming Frog free crawl limit and the licensed default?

Expected: 500 URLs free; 5 million as the licensed default.

File: playbooks/crawl-audit-settings.md 1

### Q15
Default thread count and what auto-throttle does?

Expected: 5 threads; auto-throttle slows when the host returns 429 or 503 or
drops connections.

File: playbooks/crawl-audit-settings.md 3

### Q16
The site builds content with scripts. Which crawl modes do you run and in what
order?

Expected: Text Only first (the raw HTML), then JavaScript rendering on a sample;
compare before claiming a rendering fault.

File: playbooks/crawl-audit-settings.md 2

### Q17
What does 'ignore robots.txt but report status' do?

Expected: Downloads and reports robots.txt but does not obey its rules. Use only
on sites you own or are cleared to test.

File: playbooks/crawl-audit-settings.md 3

### Q18
PageSpeed API limit in a crawler and the consequence for a 10,000 URL site?

Expected: 25,000 a day and 60 per 100 seconds per user, about 36 URLs a minute
at best; test templates or a sample.

File: playbooks/crawl-audit-settings.md 6
