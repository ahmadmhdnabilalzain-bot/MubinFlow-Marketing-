# Playbook: diagnosing a traffic drop or ranking update

Trigger: organic clicks or rankings fall by more than 20 per cent
against the comparable period, or an alert fires [judgment]. Inputs:
`measurement-plan`, `optimisation-plan`, Search Console, analytics, change log,
status dashboard. Output: a diagnosis note (cause, evidence, plan), and a
`seo-change-set` if needed.

Verified: 2026-12-14.

## Diagnosis order (stop when a cause explains the whole drop)

1. Measurement: did tracking change? Compare Search Console clicks with
   analytics sessions; check consent changes, tag removals, GA settings.
   Done when the two sources agree about the shape of the drop.
2. Site change: consult the change log for the week before the drop:
   releases, plugin updates, redirects, robots, noindex, template
   changes, hosting.
3. Technical: robots.txt (fetch it now), page indexing report trend,
   5xx and 404 spikes, Crawl Stats, canonical changes, JavaScript
   rendering breaks ([crawl](../frameworks/crawl-render-index.md)).
4. Segment the loss: which pages, queries, countries, devices,
   languages, brand versus non-brand, search appearance. Done when you
   can say "x% of the loss is in y".
5. Seasonality: compare with last year's same weeks and Ramadan, summer
   and holiday effects ([UAE](../uae.md)).
6. Demand and SERP: did impressions fall (demand or ranking) or only
   clicks (CTR, features, AI answers,
   [zero-click](../frameworks/zero-click-ai.md))?
   Check the results page for the lost terms.
7. Competitors: did someone new take the position (new page, brand)?
8. Google updates: check the Search Status Dashboard for core, spam or
   other updates overlapping the drop date. [S33] As of 2026-12-24 it
   lists core updates in March, May, November and December 2026 (2 to
   18 December), a January 2027 core update preannounced on 16 December,
   and spam updates in March, June, August, September and December
   2026 (8 to 9 December). [S123] See
   [the update note](../frameworks/google-updates-december-2026.md).
9. Manual actions and security issues in Search Console.
10. Link profile: sudden loss of important links or a spam spike.

Before concluding, check whether a further update has been announced or
is rolling out: open the dashboard for anything started, announced or
still marked in progress, and do not diagnose against a window that is
still moving. If one is due, say so in the note, set the next review for
a week after it ends, and fix only the causes found in steps 1 to 4
meanwhile. [S33]

## If an update is the cause

- Wait for the rollout to end plus at least a week, then compare with
  the week before it began. [S32]
- A small movement (a few positions) calls for no drastic action; a
  large one calls for a content-quality review against the helpful-content
  self-assessment. [S32][S28]
- Do not delete content in a panic; recovery can take days to months
  and may need the next core update; there is no guarantee. [S32]
- Improve what the segment shows: pages that lost are usually thin,
  generic, outdated or beaten by pages with first-hand expertise
  ([trust](../frameworks/clusters-eeat.md)).
- Do not blame "the algorithm" in a client report without evidence of
  timing and segment.


## Settings read from Google, 2026-12-14

- Google's guide names five causes to test: algorithmic update,
  technical issue, security issue, spam issue (manual action or
  automated) and seasonality or changing interest, plus a reporting
  glitch; start with the Search Console Data Anomalies page [S14015].
- Technical faults: check the Crawl stats and Page indexing reports
  for a matching spike; a misplaced noindex shows as a slow drop,
  because it depends on Google recrawling the page [S14015].
- Security: Security Issues report; spam: Manual Actions report
  [S14015].
- Update events and durations: the ranking-updates page [S14014].
  Core update changes can take days or months to confirm [S14016].

## Advanced methods

1. Shape reading. A cliff on one day points to a release, an update
   start or a block; a slope points to seasonality, demand or a slow
   canonical or noindex effect.
2. Impressions versus clicks. Fall in both: ranking or demand. Clicks
   alone: CTR, features or AI answers.
3. Position-band table. Count queries per position band before and
   after; a small shift (2 to 4) differs from a large one (4 to 29)
   and the response differs [S14015].
4. Control segment. Compare to pages or languages you did not touch.
5. Counterfactual test. Each hypothesis must say what you would see
   if it were wrong.

## Choosing

- Brief: cliff on one day, release the day before. Roll back first,
  test, then fix forward. Why not wait for the next update.
- Brief: slow slope across all pages. Check seasonality (Ramadan,
  summer) and demand with Trends before pages.
- Brief: drop inside a core update window with no site change. Wait
  until a week after the end, then size the drop in positions.
- Brief: drop only in clicks, impressions flat. Check features and AI
  answers on the lost terms ([zero-click](../frameworks/zero-click-ai.md)).

## Output: the diagnosis note

Cause (or "not established" with what was ruled out), evidence (with
screenshots of dates and segments), expected recovery window as a range
with conditions, fix list with owners, what to watch weekly.

## Failure modes

- Reacting before the rollout ends. Detect: the dashboard shows the
  update still in progress.
- Treating a tracking break as a ranking loss. Detect: analytics and
  Search Console disagree.
- Undoing recent work out of fear without testing it.

## Effort

Initial diagnosis 0.5 to 1 day; full content review 2 to 5 days
[judgment].

## Release-log correlation (run this before theory)

Most sudden, sharp drops follow something the site did, not something
Google did. Build a dated list of every change in the 14 days before the
first bad day: releases, cache and CDN rules, robots, redirects,
sitemap jobs, template edits, tag changes. Then lay it against the
first-bad-day on a chart of clicks by segment.

1. Segment first, so the list has a target. Split the loss by language,
   language folder, page type, device and brand against non-brand, in
   one table. Method: loss per segment = (clicks now - clicks before) /
   clicks before, on equal-length windows; a segment that carries most
   of the lost clicks while the rest is flat is the lead. Worked
   sample (invented furniture store, clicks down 27 per cent): Arabic
   folder product pages down 64 per cent, Arabic categories down 40 per
   cent, English pages down 2 per cent, brand queries flat. A loss that
   sits in one language folder and two templates is a poor fit for a
   site-wide update or a link loss, and a good fit for a release that
   touched that folder's templates.
2. Rank the causes by how well they fit the segment and the date:
   (a) a release on or just before the first bad day that touches the
   head, robots meta, canonical, hreflang or cache; (b) a sitemap job
   that changed every `lastmod`, or a cache or edge rule that serves
   one country's tags to another; (c) a core update overlapping the
   date; (d) links. Say the test for each. For an update the test is:
   did the drop start on its start date, and did the pages outside the
   segment move too? If not, it ranks below the release.
3. Confirm with one test, not an opinion: `web_fetch` five affected URLs and
   have the client's team run URL Inspection. Compare the live robots meta and
   header, the user-declared canonical with the Google-selected canonical, and
   the hreflang set. A `noindex` that the page source should not carry, a
   canonical pointing at another folder, or a set missing its return is the
   cause. Method: the test must be able to fail; name what you would see if the
   cause were wrong.
4. Fix one class of thing, log the date, change nothing else. Where a
   release is the cause and a freeze is coming, the fastest safe route
   is to roll the release back, then fix forward after the freeze.
5. Acceptance: a crawl of 500 sampled URLs with zero stray `noindex`
   and zero cross-folder canonicals, return pairs complete ([sample
   test](hreflang-pairs.md)), sitemap `lastmod` restored to the true
   change dates, then request validation in Search Console for the
   affected group.
6. Refuse, with the reason: a disavow (no link evidence, and it does not
   fix a signal); a rewrite of product descriptions (the pages are not
   thin, they are mis-signalled); a site-wide indexing request (it
   queues work and does not fix the signal). [S26][S4]
7. Monitor for 28 days with thresholds: stray `noindex` and
   duplicate-canonical counts falling to under 1 per cent of sampled
   URLs, the segment's clicks back above 80 per cent of the baseline,
   indexed URLs in the folder rising toward the sitemap count, tracked
   terms returning.

## Recovery as a range

Recrawl and re-evaluation are not instant. Method: URLs to refetch
divided by Googlebot requests a day for that segment gives the days of
every request needed; real recovery takes several times that. If
22,000 Arabic URLs must be refetched and the folder gets about 6,000
Googlebot requests a day, a full pass is at least 4 days of every
request and in practice several weeks; ranking re-evaluation follows.
Give a range (for example partial return in 2 to 4 weeks, most in 6 to
10), the reasons it could be longer, and no date.

## The board note

State what is known (the segment, the date, the fault found), what is not
(whether the update overlaps and by how much), and what it costs, as a
labelled estimate. Method: money at risk = monthly organic revenue x the
share lost; the part tied to the fault = that figure x the segment's
share of the lost clicks, as a range. Worked sample: AED 2.6 million a
month organic, down 27 per cent, is about AED 0.70 million a month; the
part tied to the fault (the Arabic folder, say 55 to 65 per cent of the
loss) is about AED 0.39 to 0.46 million a month while it stands. Say
it is an estimate, give the recovery range, and list the decisions the
board must take (approve the rollback, hold the freeze exception).
