# Questions D51: SEO sources read 2026-12-14

Answer from the pack alone. Expert items are marked (expert); selection
items (selection).

### Q23 (expert)
Which redirect codes does Google treat as strong and weak signals, and
how many hops does it follow?

Expected: 301 and 308 strong; 302 and 307 weak. Up to 10 hops; the URL
  Inspection tool follows none.

File: seo-specialist/playbooks/seo-audit-run.md

### Q24 (expert)
Robots file limits Google enforces?

Expected: 500 KiB, content after is ignored; cached up to about 24 hours.

File: seo-specialist/playbooks/seo-audit-run.md

### Q25 (selection)
Which title sources and rules go in a change set?

Expected: Distinct, concise title in the page's script, brand at one end;
  Google may rewrite per query, so a changed title in results does not
  prove the tag failed.

File: seo-specialist/playbooks/on-page-change-set.md

### Q26 (expert)
A page returns 200 with an error message. What does Google report?

Expected: A soft 404; fix by status code if gone, by content if a real
  thin page.

File: seo-specialist/playbooks/read-site-audit.md

### Q27 (expert)
Search Console API row cap for a big site's page export?

Expected: 50,000 rows per day per search type, so the export is partial;
  say so in the fix list.

File: seo-specialist/playbooks/read-site-audit.md

### Q28 (selection)
Core update just ended. When do you attribute a change?

Expected: Wait a full week after it completes, then compare with the week
  before it began rolling out.

File: seo-specialist/playbooks/monitoring-report.md

### Q29 (expert)
Which link practices does Google's spam policy name besides paid links?

Expected: Goods or products sent for a link, excessive link exchanges,
  automated links, a link required by contract terms, advertorials and
  guest posts with optimised anchors, low-quality directories, widely
  distributed widget or footer links.

File: seo-specialist/playbooks/link-building.md

### Q30 (expert)
Small site, domain change: move all at once or in sections?

Expected: Google recommends all at once for small and medium sites; large
  sites may go in sections or test one section first. Submit Change of
  Address for every verified variant.

File: seo-specialist/playbooks/site-move-redirects.md

### Q31 (expert)
Lighthouse performance weights?

Expected: FCP 10, Speed Index 10, LCP 25, TBT 30, CLS 25 per cent; 90 or
  above is good, 0 to 49 poor.

File: seo-specialist/playbooks/speed-schema-bing-tools.md

### Q32 (expert)
Bing URL submission quota?

Expected: 10,000 URLs per domain per day, resetting at midnight UTC; Bing
  recommends IndexNow instead.

File: seo-specialist/playbooks/speed-schema-bing-tools.md

### Q33 (expert)
What does the Keyword Planner top of page bid range mean?

Expected: About the 20th and 80th percentile of what advertisers paid, from
  the last 30 days; absent for keywords with little bid history. Competition
  measures advertisers, not organic difficulty.

File: seo-specialist/playbooks/keyword-competitor-data.md

### Q34 (expert)
Keyword Planner input limits and what it refuses?

Expected: 80 characters and 10 words per keyword; sensitive categories such
  as health and finance return nothing.

File: seo-specialist/playbooks/keyword-research.md

### Q35 (expert)
Business Profile API limits and access?

Expected: Access only after Google approves a request; default 300
  queries a minute; 10 edits a minute per profile, which cannot be raised.

File: seo-specialist/playbooks/local-seo-multi-location.md

### Q36 (selection)
Ten branches suspended after a mass edit. What route and evidence?

Expected: Bulk reinstatement for 10 or more locations: spreadsheet of
  profile IDs plus registration, licence or utility bills; never a
  duplicate profile.

File: seo-specialist/playbooks/local-seo-multi-location.md

### Q37 (expert)
Is a virtual office eligible for a Business Profile? Can you pay for a
better local rank?

Expected: No to both: a rented mailing address where the business does not
  operate is ineligible; there is no way to request or pay for local rank.

File: seo-specialist/playbooks/local-seo.md

### Q38 (expert)
How does Google treat robots.txt fetch failures (429 or 5xx)?

Expected: Stops crawling for 12 hours, then uses the last good copy for up
  to 30 days; after about 30 days of errors the behaviour changes.

File: seo-specialist/playbooks/log-file-analysis.md

### Q39 (expert)
Should noindex or robots.txt be used to save crawl budget?

Expected: Not noindex: Google still fetches the page. robots.txt only for
  pages never to be crawled; it does not shift freed budget unless the
  site hits its capacity limit. Use 404 or 410 for removed pages.

File: seo-specialist/playbooks/log-file-analysis.md

### Q40 (expert)
How long can OpenAI search settings take to change after a robots.txt
update?

Expected: About 24 hours.

File: seo-specialist/playbooks/log-file-analysis.md

### Q41 (expert)
How far ahead and how low should DNS TTL be set for a host move, and what
must the firewall allow?

Expected: A conservative low value such as a few hours, at least a week
  ahead; the firewall or DoS protection must not block Googlebot.

File: seo-specialist/playbooks/migration-protection.md

### Q42 (expert)
How long must redirects and the old domain be kept after a domain move?

Expected: Redirects at least 180 days after Change of Address and while
  traffic arrives, generally a year; keep paying for the old domain for at
  least a year.

File: seo-specialist/library/d21/migration-protection-methods.md

### Q43 (expert)
Redirect chain length Google advises when a chain cannot be avoided?

Expected: Ideally no more than 3 and fewer than 5; Googlebot follows up to
  10.

File: seo-specialist/library/d21/migration-protection-methods.md

### Q44 (selection)
Small site moving to a new domain: all at once or in sections?

Expected: All at once; sections suit large sites. One change at a time;
  Change of Address for every verified variant.

File: seo-specialist/playbooks/migration-protection.md

### Q45 (expert)
Does the Search Console generative AI report replace the web totals?

Expected: No. AI feature clicks and impressions also sit in the Web search
  type of Performance; the AI report is a separate view since 31 August
  2026.

File: seo-specialist/frameworks/geo-aeo-strategy.md

### Q46 (expert)
Which spam policies cover mass city pages and what must happen to AI
content?

Expected: Scaled content abuse and doorway abuse; AI output must be
  fact-checked and reviewed by a person; Merchant Center needs IPTC
  TrainedAlgorithmicMedia on AI images and AI product text labelled.

File: seo-specialist/frameworks/programmatic-seo-guardrails.md

### Q47 (expert)
For which languages does SeekToAction work, and what is the Arabic
alternative?

Expected: English, Spanish, Portuguese, Italian, Chinese, French, Japanese,
  German, Turkish, Korean, Dutch, Russian; not Arabic. Use Clip markup or
  timestamps in the YouTube description.

File: seo-specialist/frameworks/youtube-and-video-seo.md

### Q48 (expert)
YouTube chapter rules?

Expected: First timestamp 00:00, at least three in ascending order, each
  at least 10 seconds.

File: seo-specialist/frameworks/youtube-and-video-seo.md

### Q49 (expert)
Which pages may use the Indexing API and what is the default publish
quota?

Expected: Job posting and livestream event pages only; 200 publish
  requests a day; up to 100 in a batch.

File: seo-specialist/playbooks/search-console-settings.md

### Q50 (selection)
Content that loads on scroll is not indexed. Fix?

Expected: Load it when it enters the viewport (IntersectionObserver), not
  on a click or user action.

File: seo-specialist/playbooks/javascript-rendering-diagnostics.md

### Q51 (expert)
How does Google decide a page's language, and is hreflang or lang used?

Expected: From the visible text; not from lang attributes, hreflang or the
  URL. Keep one language per page and avoid side-by-side translations.

File: seo-specialist/playbooks/multilingual-seo.md

### Q52 (expert)
Disavow file limits, and why not build it from the Links report alone?

Expected: 100,000 lines and 2 MB including comments; the Links report is a
  sample with 1,000-row tables and 100,000-row exports. An advanced tool
  that can harm the site.

File: seo-specialist/playbooks/penalty-security-recovery.md

### Q53 (expert)
What three things must a reconsideration request contain?

Expected: The exact issue, the steps taken to fix it, and the outcome; do
  not resubmit before a decision; reviews take days to weeks.

File: seo-specialist/playbooks/penalty-security-recovery.md

### Q54 (selection)
Does Apple Maps listing apply to a UAE client today?

Expected: Apple says availability varies by country; confirm the UAE on the
  page before promising.

File: seo-specialist/frameworks/other-engines.md

### Q55 (expert)
How strong are redirects, rel=canonical and sitemap inclusion as canonical
signals, and what must not happen?

Expected: Redirect and rel=canonical strong, sitemap weak; do not name
  different URLs as canonical for one page with different methods.

File: seo-specialist/frameworks/duplicates-facets.md

### Q56 (expert)
How long does a Page indexing issue stay listed, and when does a repeat
keep its first-detected date?

Expected: Until 90 days after the last instance; a repeat within 90 days
  keeps the original first-detected date. Under about 500 pages the
  report is not needed.

File: seo-specialist/frameworks/indexing-triage.md

### Q57 (expert)
What does "Discovered - currently not indexed" mean and what do you check?

Expected: Found but not crawled, often because Google expected the crawl to
  overload the site; check server speed, errors and URL count, not page
  quality.

File: seo-specialist/frameworks/indexing-triage.md

### Q58 (expert)
Search Console API quota and data retention?

Expected: 1,200 queries a minute per site; URL Inspection 2,000 a day;
  16 months of data kept; the bulk export has no backfill.

File: seo-specialist/frameworks/search-console-reports.md

### Q59 (expert)
When both nosnippet and max-snippet:50 appear, which applies, and do they
cover AI Overviews?

Expected: nosnippet applies; both limit use of content in AI features as
  well as web search, Images and Discover.

File: seo-specialist/frameworks/html-css-basics.md
