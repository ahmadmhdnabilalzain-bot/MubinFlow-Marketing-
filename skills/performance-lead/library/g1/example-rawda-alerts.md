# Worked example: alert sheet and a tracking break, Rawda Motors (fictional)

Verified: 2026-12-14 (platform settings from [S18200] the Meta day cap of 175
per cent, [S18235] the transfer's 24-hour schedule, [S5610] event-ID
pairing; the dealer is fictional). A used-car dealer in Dubai, Meta lead ads
at AED 300 a
day, sales closed in the showroom, uploaded weekly from the CRM. Files
used: [alert rules](alert-rules.md),
[conversion set-up by platform](conversion-setup-by-platform.md),
[ad data in BigQuery](bigquery-ad-data.md).

## The sheet (provisional until day 14)

- PACE: alert above 1.75 times budget (AED 525), Meta's own day cap [S18200],
  warn at 450.
- NO RESULTS: on, under 1 per cent chance of zero.
- COST SPIKE: on, 1.5 times the median and modified z over 3.5.
- TRACKING BREAK: on, clicks within 30 per cent and results at 30 per
  cent or less of the median. First on the list because the site was
  rebuilt last month.
- DELIVERY: warn below 30 per cent of usual spend.
Reader: the performance lead's daily check at 18:00 on complete days.
Actor: the PPC specialist, who pauses the ad set on an order of one
working hour; the Account Manager is told.

## The dry run

Seven past days (spend 295 to 310, 9 to 13 results) and the planted fault
day: spend 330, 210 clicks, 1 result.

    ALERT COST_SPIKE: cost/result 330 vs 27
    ALERT TRACKING_BREAK: clicks steady, results 1 vs usual 11
    exit 1

The normal days alert nothing (the script's tests cover a steady day).
Pace does not fire: 330 is 1.1 times the budget.

## The incident

The alert fired on day 31. The performance lead did not touch bids or
budgets. The last change in the log was a site deployment the day
before. The event diagnostic showed the lead event still firing, but with
no event ID, so the browser and server copies no longer paired and the
platform dropped the later one in its de-duplication. The developer
restored the shared ID; the next day returned to 10 results.

## Choosing, written down

Why all five rules: a rebuilt site makes tracking the largest risk and the
budget is AED 9,000 a month. Why not a BigQuery job: one account and one
platform; the exported sheet with the script is enough, revisit at a
second platform. Why a seven-day baseline and not last year: no peak
event in the window; around Eid it would change to the same weekday
and last year's event days.
