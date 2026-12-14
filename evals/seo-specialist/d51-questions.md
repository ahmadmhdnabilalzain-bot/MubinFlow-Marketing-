# Questions D51: SEO sources read 2026-12-14

Answer from the pack alone. Expert items are marked (expert); selection
items (selection).

### Q1 (expert)
Give Google's three Core Web Vitals bands for LCP, INP and CLS.

Expected: LCP good up to 2.5 s, poor above 4 s; INP good up to 200 ms, poor
  above 500 ms; CLS good up to 0.1, poor above 0.25; judged at the 75th
  percentile of real visits.

File: seo-specialist/frameworks/core-web-vitals.md

### Q2 (expert)
Why can Lighthouse not report INP, and what stands in for it?

Expected: No user input occurs in a lab run; total blocking time is the lab
  proxy and is not itself a Core Web Vital.

File: seo-specialist/frameworks/core-web-vitals.md

### Q3 (selection)
Home page LCP is 4.1 s and time to first byte is the largest part. First
move?

Expected: Hosting and CDN, not images; TTFB alone can make 2.5 s
  impossible.

File: seo-specialist/frameworks/core-web-vitals.md

### Q4 (expert)
Does Google publish a title length limit or a description length limit?

Expected: No limit on title length; it truncates to device width. No
  published description limit; max-snippet sets a maximum.

File: seo-specialist/frameworks/titles-media.md

### Q5 (expert)
Name four conditions for a video to be indexed.

Expected: Indexed watch page; video in video, embed, iframe or object
  element; loads without a user action; not hidden; valid thumbnail at a
  stable URL.

File: seo-specialist/frameworks/titles-media.md

### Q6 (selection)
Arabic titles are truncated in results. What do you do?

Expected: Measure rendered width; cut qualifier, then place, never the main
  phrase or brand; test a Latin brand inside an Arabic title because a
  script mismatch can cause a rewrite.

File: seo-specialist/frameworks/titles-media.md

### Q7 (expert)
Which structured data properties are required for BreadcrumbList and for
Article?

Expected: BreadcrumbList: at least two ListItems. Article: none required,
  add the recommended ones that apply.

File: seo-specialist/frameworks/structured-data.md

### Q8 (expert)
A client asks for FAQ markup for a rich result. Answer.

Expected: The FAQ rich result stopped on 7 May 2026 and documentation was
  removed; do not sell it as visibility.

File: seo-specialist/frameworks/structured-data.md

### Q9 (selection)
A WordPress site has two SEO plugins and two Product blocks. Fix?

Expected: Pick one plugin to emit schema and disable the other's.

File: seo-specialist/frameworks/structured-data.md

### Q10 (expert)
What does Google say about deleting older content to look fresh?

Expected: It will not make the site seem fresh and is on Google's list of
  things that do not work; deleting is a last resort for content that
  cannot be salvaged.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q11 (expert)
Redirect chains: how many hops does Googlebot follow, and what does
Google advise?

Expected: Up to 10 hops; point straight to the final URL. 301 loses no
  PageRank.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q12 (selection)
A client wants every page under 10 clicks deleted. Response?

Expected: Decline; run the per-URL decision tree, merge overlaps first.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q13 (expert)
How should paginated category pages be canonicalised, and does
rel=next/prev still matter to Google?

Expected: Each page its own canonical, never the first page; no fragment
  page numbers; Google no longer uses rel=next/prev.

File: seo-specialist/playbooks/store-seo.md

### Q14 (expert)
Merchant feed: preorder or backorder for an existing product taking
orders?

Expected: Backorder; preorder is for unreleased products. To hide a
  product temporarily, pause it, do not delete it.

File: seo-specialist/playbooks/store-seo.md

### Q15 (selection)
5,000 SKUs, supplier text only. Plan?

Expected: Templates from real attributes, hand-written copy for the top
  sellers, noindex duplicates until rewritten.

File: seo-specialist/playbooks/store-seo.md

### Q16 (expert)
Which link forms does Google reliably follow, and which fail?

Expected: `<a>` with an `href`. A span with a click handler or a
  `javascript:` href may not be followed; an onclick on a real href
  anchor still works.

File: seo-specialist/frameworks/architecture-linking.md

### Q17 (expert)
What does Google say about non-ASCII characters in URLs?

Expected: Percent-encode them in `href` values; use hyphens, readable
  words, and remember URLs are case sensitive. Matters for Arabic slugs.

File: seo-specialist/frameworks/architecture-linking.md

### Q18 (selection)
Service firm with 20 pages asks for a silo structure. Answer?

Expected: Flat: every page in the menu or one click below it; silos give
  nothing to organise.

File: seo-specialist/frameworks/architecture-linking.md

### Q19 (expert)
Two pages name each other by hreflang only in one direction. Result?

Expected: The tags are ignored; Google may still process pairs that point
  at each other.

File: seo-specialist/playbooks/hreflang-pairs.md

### Q20 (expert)
Does Google use hreflang or the lang attribute to detect page language?

Expected: No. It reads the text; an English page under an Arabic URL is a
  content fault.

File: seo-specialist/playbooks/hreflang-pairs.md

### Q21 (selection)
Bilingual PDFs: which hreflang method?

Expected: The `Link:` HTTP header, the only method for non-HTML files.

File: seo-specialist/playbooks/hreflang-pairs.md

### Q22 (expert)
How long does "Validate fix" take in Page indexing, and how do you speed
it?

Expected: Up to about two weeks, sometimes much longer. Submit a sitemap of
  only the affected important pages, filter the report by it, then
  request validation.

File: seo-specialist/playbooks/first-90-days.md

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
