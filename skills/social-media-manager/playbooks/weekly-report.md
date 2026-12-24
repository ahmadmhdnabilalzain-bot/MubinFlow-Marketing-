# Playbook: write the weekly performance report and act on it

The weekly read is internal and is not sent. A content-package client
gets one report per period, 48 hours after it ends, compared with the
period before the start; an ads management client gets the written
monthly report and the live dashboard (4wz).

## Trigger

Every Monday for the week before. Output: `social-report`, no sign-off
step; it goes to the Account Manager. The period's client report is
built from the weekly reads.

## Inputs

Platform insights exports, `publishing-log`, `measurement-plan`, last
week's report, the calendar; `engagement-log` only when the order has
the ads service, which replies.

## Steps

1. Pull the numbers on the same day each week, with the same windows
   (Monday to Sunday, Gulf Standard Time). Done when each metric has
   this week, last week and the four-week median.
2. Reconcile: posts planned against posts published; missing numbers
   explained. Done when the discrepancy is zero or explained.
3. Rank posts by the metric of their job
   ([social metrics](../frameworks/social-metrics.md)); name the top
   three and bottom three with one-sentence reasons.
4. On an order with the ads service, read the community: volume, share
   inside window, escalations, common questions.
5. Find causes: hook, format, time, topic, platform change, outside
   event. Write each as observation, cause, confidence, evidence.
6. Judge angles and series: when a series reaches its verdict date
   or an angle has its sample, write the verdict as a finding that
   starts with the angle id, by the rules in the
   [angle log](../frameworks/angle-log.md). Done when no series is
   past its verdict date without a verdict.
7. Decide: the changes for next week, each with an owner and the signal
   that will judge it; the experiments running and their decision
   dates.
8. Check for platform changes: a metric definition change (for example
   the Shorts view definition on 2025-03-31 [S38]) can look like a
   performance change.
9. Only when the order has the ads service, pick boost candidates: posts
   above 1.5 times their job median
   with a conversion path; hand to the PPC Specialist
   ([boost hand-off](boost-handoff.md)).
10. Run the [report review checklist](../checklists/report-review.md);
    send.

## What to check first when results are bad

1. Did the posts go out as planned? (a publishing failure looks like
   poor performance)
2. Was the platform's insight definition changed or an outage logged?
3. Did cadence, format or time change?
4. Is a campaign or competitor taking attention?
5. Is it the hook: check three-second views and watch-through.
6. Only then change strategy.

## Decision points

- One bad week: change nothing structural; two bad weeks in a row with
  a cause: act; with no cause: widen the data window to four weeks.
- A client who wants a vanity number: report it, then show the job
  metric beside it.

## Quality gate

Every metric in the report is tied to a decision or removed.

## Failure modes

- A report that lists numbers and no changes.
- Reporting outliers as trends.
- Calling an angle lost from one post, or from a post nobody
  watched past the hook.

## Effort

One to two hours a week per client.

## Platform reading rules (read 2026-12-14)

- Instagram insights reach back 90 days only; audience demographics
  need preset timeframes and reach over 100 accounts (try a longer
  preset if Last 7 days shows none); Total followers needs 100
  followers; Views is still being introduced, so it may be missing on
  an account [S157]; export weekly so no week is lost, and use
  the same view every week. A definition
  change on a platform date must be noted in the report before any
  comparison across it [S38]. Example, re-read 2026-12-14: from 31
  March 2025 YouTube counts a Short view at start or replay with no
  minimum watch time, and keeps the older measure as "Engaged views";
  partner eligibility and Shorts revenue still use engaged views.
  [S38]
- Live and replay numbers differ: a saved Live carries video only, not
  its comments, likes or viewers, so export those during the week
  [S15008].

## Advanced method: the changes ledger

Keep one table across weeks: change made, date, signal that judges it,
verdict date. The report's decide step reads this ledger first, so a
change is judged on its own date and not re-argued every Monday.
Two changes at once in one slot cannot be separated; make one.

## Traps

- Week-over-week on a holiday week (Eid, National Day); compare with
  the four-week median and mark the holiday.
- Boost-lifted posts compared with organic ones.
- A metric added because the platform now shows it.

## Choosing

- A client who reads one page: a three-line summary with the job
  metric, one change and one decision. Not the full table.
- A report after a platform change: lead with the change. Not a
  performance story.
- Ten metrics available: report those tied to a decision this week.
  Not all of them.
- A quiet week: say so and hold the plan. Not a new idea to fill space.
