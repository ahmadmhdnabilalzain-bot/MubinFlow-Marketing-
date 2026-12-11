# Questions

Factual questions an agent must answer from the pack.

### Q37
State playlistItems.list maxResults.

Expected answer: 0 to 50, default 5; ignored when id is used; playlistId or id,
exactly one.
File: `youtube-channels-videos.md`

### Q38
What is the PageSpeed default strategy and category, and the allowed categories?

Expected answer: strategy defaults to desktop (always send mobile or desktop);
with no category only performance runs. Categories: accessibility, best-
practices, performance, seo.
File: `pagespeed-api.md`

### Q39
State the Core Web Vitals thresholds and how a page passes.

Expected answer: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less, at the
75th percentile; all three must meet the target.
File: `pagespeed-metrics.md`

### Q40
Where should the current Lighthouse score weights be read, and what were
Lighthouse 10's?

Expected answer: From categories.performance.auditRefs[].weight and
lighthouseVersion in the answer. Lighthouse 10: FCP 10, Speed Index 10, LCP 25,
TBT 30, CLS 25 per cent.
File: `pagespeed-metrics.md`

### Q41
Why can Lighthouse not report INP, and what stands in?

Expected answer: INP is a field metric; the lab proxy is Total Blocking Time.
File: `pagespeed-metrics.md`

### Q42
What are the Lighthouse score colour bands and the scoring curve control points?

Expected answer: 0 to 49 poor, 50 to 89 needs improvement, 90 to 100 good. The
25th percentile of HTTP Archive data maps to 50 and the 8th to 90.
File: `pagespeed-metrics.md`

### Q43
What should you read first in a PageSpeed answer?

Expected answer: lighthouseResult.runtimeError, then runWarnings, then finalUrl
against the requested address, then lighthouseVersion, then whether field data
exists.
File: `pagespeed-api.md`

### Q44
Does PageSpeed need a key, and does the page document a numeric quota?

Expected answer: A key is optional (advised for frequent automated queries). No
public page gives a numeric quota; read it from the Cloud console Quotas page.
File: `pagespeed-api.md`

### Q45
Which Places fields does the product's adapter request and what does one page
cost?

Expected answer: id, displayName, rating, userRatingCount, priceLevel,
businessStatus, websiteUri, types, nextPageToken: Enterprise SKU, USD 0.035 a
page of up to 20 at the first tier.
File: `adapter-today.md`

### Q46
Why do the YouTube and PageSpeed adapters refuse by default, and how can
PageSpeed still run?

Expected answer: Their pages show the key only as a key= parameter, and keys
never go in addresses, so they refuse not-offered until headerRead is proved;
PageSpeed may run keyless.
File: `adapter-today.md`

### Q47
Name an adapter pitfall in status mapping.

Expected answer: Any 401 or 403 becomes not-connected, so a YouTube 403 such as
commentsDisabled would read as a bad key; read the service's own words.
File: `adapter-today.md`

### Q48
A client wants a trend chart of competitor subscriber counts over a year. What
do you say?

Expected answer: Public figures may be stored 30 days at most; a year of stored
counts is outside the policy as read; counts are rounded to three significant
figures; ask the lead; the client takes the policy question to its
own counsel.
File: `youtube-terms-errors.md`

### Q49
How do you tell a lab run from real visitors in a PageSpeed answer?

Expected answer: Lab is lighthouseResult; field is loadingExperience (page) and
originLoadingExperience (origin), and may be absent for small sites. Report both
and name the gap.
File: `pagespeed-metrics.md`

### Q50
How deep did a live search.list query go, and what did totalResults hold?
Expected answer: About 600 items (12 pages of 50 and a 13th of 1), then no
token. totalResults read 1,000,000 on every page: a placeholder, not a count.
File: `youtube-search-comments.md`

### Q51
What do live PageSpeed field answers now contain, and how is CLS scaled?
Expected answer: INP, LCP, FCP, CLS and an experimental time to first byte,
with no FID. The CLS value is the score times 100 (bands 0 to 10, 10 to 25).
File: `pagespeed-api.md`
