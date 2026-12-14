# Pages crawled but not indexed: rank the causes

Verified: 2026-12-14

Use when Search Console's Page indexing report shows many URLs as
"Crawled - currently not indexed" and someone asks which to fix
first. Not for "Discovered - currently not indexed" (never crawled);
see the last section.

## What the status means

Google crawled the page and did not index it. Google adds that it does
not index every page on the web, so the message alone is not a fault
[S17]. Google also says the example list is limited to 1,000 URLs and
may not show every URL in a status [S17]. So the report gives a
sample, not the full set: sample by template, then count by template
from the crawl.

## Step 1: separate the pages that matter

1. Export the sample, then group by template (path pattern or page
   type). Done when each group has a count and 5 URLs.
2. Rank groups by the money they carried before: clicks, orders and
   inbound links in the last good period; then by the money they
   should carry. A group with no past value waits [judgment].
3. Check the top group with the URL Inspection tool, and compare the
   crawl date with the date of the site change. Done when you know
   whether the status began at the change.

## Step 2: rank the causes (likeliest first for a redesign)

Rank by how often each explains a template-wide miss, and by how
cheap it is to test [judgment]. Test in this order:

1. Content that the crawler does not see: the page needs script to
   show its main text, or the text sits behind a tab or a load event
   ([JavaScript](../playbooks/javascript-rendering-diagnostics.md)).
   Test: compare raw HTML with the rendered HTML in URL Inspection.
2. Duplicate or near-duplicate pages: one template, supplier text, or
   parameter variants; Google picks another URL as canonical
   ([duplicates](duplicates-facets.md)). Test: the user-declared
   and Google-selected canonical in URL Inspection.
3. Thin pages: little text beyond the template, no unique facts, no
   reason to exist next to a stronger page. Test: unique words per
   page after removing the template text.
4. Weak internal links: pages reached only by search, filters or a
   sitemap, deep in the click path ([architecture](architecture-linking.md)).
   Test: crawl depth and inlinks per URL.
5. Quality or trust signals sitewide: thin sitewide proof, no
   authorship or business facts ([clusters and trust](clusters-eeat.md)).
   Slowest to fix; call it only after 1 to 4 are ruled out.
6. Capacity: a very large site with slow responses can be crawled and
   indexed less [judgment]. Test: server response time and crawl
   stats.

Done when the top group has one named cause with the evidence, or the
note "cause unproven; next test".

## Step 3: fix and measure

- Fix by template, not by page. Change one class of thing at a time
  and date it.
- Do not resubmit the sitemap or mass-request indexing as the fix;
  request inspection on about five fixed URLs as a check.
- Recheck the report after 4 weeks; report the share of the group now
  indexed as a range with the sample size, and give no date.
- Pages that should never be indexed (filters, internal search):
  leave them out of the count and say so.

## Discovered, not crawled

"Discovered - currently not indexed" means found but not yet crawled,
often because Google expected the crawl to overload the site and
rescheduled it [S17]. Check server speed, errors and the count of
URLs the site generates, not page quality.

## Failure modes

- Treating the total (2,400) as the problem instead of the revenue
  pages inside it.
- A sitewide quality diagnosis before checking rendering and
  duplication.
- Reading a recovery date into a recrawl.

## Worked case: Rimal Roastery (fictional)

After a redesign, 2,400 product pages are "Crawled - currently not
indexed". Groups: 1,900 product pages, 300 filter pages, 200 blog
pages. The product group earned most orders before. Raw HTML shows
the description loads by script after a tab click. Cause 1. Change
set row to the web-developer: render the description in the HTML. The
filter pages are left alone. Recheck in 4 weeks on a sample of 200.

## Report settings read from Google, 2026-12-14

- Example lists are capped at 1,000 URLs and may omit URLs even
  below the cap [S14000]. Count by template from the crawl.
- Each reason carries a Source: Google or Website. Only "Website"
  reasons are yours to fix [S14000].
- "Validate fix" queues only the known URLs of that issue, not the
  site. It takes up to about two weeks and can take much longer.
  Do not press it again until it passes or fails [S14000].
- One remaining instance fails the whole validation. A page that
  turns noindex, 404 or login-gated counts as "fixed" (state Other),
  so a pass can hide pages you removed by accident [S14000].
- Validation speed-up: submit a sitemap of only the key URLs,
  filter the report by it, then validate [S14000].
- An issue lives until 90 days after its last instance; a repeat
  inside 90 days keeps the first-detected date [S14000].
- Under about 500 pages Google says the report is not needed; check
  with `site:` searches and URL Inspection [S14000].
- Duplicate reasons differ: "without user-selected canonical" (you
  gave none), "Google chose different canonical than user" (you
  gave one and Google disagreed), "Alternate page with proper
  canonical" (fine) [S14000].

## Advanced methods

1. Template sampling. Draw 30 URLs per template from the crawl, not
   the 1,000-URL sample, and inspect 5 per template by hand.
2. Sitemap per template. One sitemap file per page type turns the
   report filter into an index-rate table per template [S14000].
3. Before/after by date. Plot first-detected dates against the
   release log; a step on one day names the release.
4. Log check. Count Googlebot hits per template in server logs
   ([log analysis](../playbooks/log-file-analysis.md)); no hits
   means a discovery fault, hits without indexing a quality or
   duplication fault.
5. Canonical audit. Compare user-declared and Google-selected
   canonical for 20 pages per template; a systematic mismatch is a
   signal conflict (redirects, hreflang, internal links).

## Choosing

- Brief: shop after a redesign, thousands of product pages. Start
  at rendering, then duplication; fix by template. Why not a
  sitewide quality rewrite: it is the slowest cause.
- Brief: news or blog with fast turnover. Expect "Crawled - not
  indexed" on thin posts; prune or merge
  ([pruning](pruning-consolidation.md)). Why not mass requests.
- Brief: site under 500 pages. Use `site:` and URL Inspection on
  the 20 money pages. Why not the report: it adds noise.
- Brief: "Discovered - not indexed" on 10,000 or more URLs. Treat as
  crawl capacity and URL sprawl ([facets](duplicates-facets.md)).

## More traps

- Pressing "Validate fix" after fixing a sample: it fails on the
  first leftover instance and restarts the wait.
- Reading "Other" validation state as success.
- Treating "Duplicate, Google chose different canonical" as a
  Google fault: Source says Website for a reason.
