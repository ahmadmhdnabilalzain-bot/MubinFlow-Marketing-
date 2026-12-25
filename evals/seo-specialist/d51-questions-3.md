# Questions D51: SEO sources read 2026-12-14

Answer from the pack alone. Expert items are marked (expert); selection
items (selection).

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
  fact-checked and reviewed by a person, which Google says; ours is read
  by automated readers. Merchant Center needs IPTC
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

### Q60 (expert)
Who risks action when a site sells paid listings without tagging links?

Expected: The seller too: Google may issue manual actions and algorithmic
  actions for untagged affiliate, sponsored or guest-post links; tag paid
  links sponsored by default.

File: seo-specialist/frameworks/link-quality-spam.md

### Q61 (expert)
What do the rater guidelines say about trust, and is E-E-A-T a ranking
factor?

Expected: Trust is the most important member of E-E-A-T; E-E-A-T is not
  itself a ranking factor, a mix of factors can identify it. The
  guidelines read were dated 10 December 2026.

File: seo-specialist/frameworks/clusters-eeat.md

### Q62 (selection)
Core update announced but not yet released. What do you do before it?

Expected: Freeze large changes, take a 28-day baseline split by language,
  read the window a full week after completion; promise no recovery.

File: seo-specialist/frameworks/google-updates-december-2026.md
