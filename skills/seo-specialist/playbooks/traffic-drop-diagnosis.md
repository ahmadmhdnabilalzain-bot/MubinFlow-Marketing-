# Playbook: diagnosing a traffic drop or ranking update

Trigger: organic clicks or rankings fall by more than 20 per cent
against the comparable period, or an alert fires [judgment]. Inputs:
`measurement-plan`, `optimisation-plan`, Search Console, analytics, change log,
status dashboard. Output: a diagnosis note (cause, evidence, plan), and a
`seo-change-set` if needed.

Verified: 2026-12-06.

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
   other updates overlapping the drop date. [S33] As of 2026-12-10 it
   lists core updates in March, May and November 2026, a December
   2026 core update announced on 24 November and not yet released,
   and spam updates in March, June, August, September and December
   2026 (8 to 9 December). [S123] See
   [the December note](../frameworks/google-updates-december-2026.md).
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
