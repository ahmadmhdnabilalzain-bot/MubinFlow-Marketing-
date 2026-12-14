# Meta ads: budget rules, spending limits and Marketing API limits

Verified: 2026-12-14 (Meta Help Center and developer pages read today)

Map: budget against a cost per result goal, "Budget rules"; account
and campaign spending limits, "Spending limits"; Marketing API call
limits, "Marketing API rate limits"; reporting limits, "Reporting
limits". Creative sizes are in
[meta-placement-sizes.md](meta-placement-sizes.md).

## Budget rules

Meta's Help Center names the strategy "cost per result goal"; many
tools still say "cost cap".

- Cost per result goal: the daily budget should be at least 5 times
  the goal. A goal of 5 needs a daily budget of at least 25 [S30203].
- Any performance goal: the daily budget should in general be at
  least 10 times the average cost of that goal. At 5 per link click,
  the budget is at least 50 [S30204].
- The goal must also be set high enough to be reachable; a bid cap is
  the most you will bid in an auction, a cost per result goal is the
  average you want per optimisation event [S30204].
- Minimum budgets depend on the business vertical, budget type, buying
  type, bid strategy, optimisation, currency and schedule. Ads Manager
  shows an alert when a budget is below the minimum and may recommend
  more even above it. The page states its examples in US dollars and
  says minimums vary by country and objective [S30203]. Read the figure
  in the AED account's own budget field; the page gives no AED table.
- Lowering a lifetime budget: the new amount must be at least what has
  been spent plus 10% of what was spent in the last 2 days. Spent 300,
  of which 100 in the last 2 days: the new budget is at least 310
  [S30203].
- Do not cut a daily budget late in the day: the system may already
  have spent past the new figure (200 cut to 100 at 17:00) [S30203].
- With Advantage+ campaign budget, spend moves freely between ad sets,
  so the risk of under-delivery is lower [S30203].

## Spending limits

Three different caps exist; do not mix them up.

1. Daily spending limit, set by Meta: ads can pause below your own
   budget when it is reached; it resets every day [S30205][S30208].
2. Ad account spending limit, set by an account admin [S30205]:
   - A flexible lifetime cap on total spend across all campaigns,
     counted from the time it is set. When reached, ads pause and the
     account stops spending; ads still show as active in Ads Manager
     and a notification is sent.
   - Not available to an account set up for available funds.
   - Set in Payment settings; admin only; changes take about 15
     minutes to apply [S30207].
   - It cannot be set below the amount already spent; if rejected,
     enter a higher limit or reset the amount spent to 0 [S30207].
   - The amount spent does not reset by itself at month end. Some
     accounts can switch on an automatic reset on the 1st of each
     month alongside the manual lifetime limit [S30205][S30209].
   - To resume at once: change the limit, remove it, or reset the
     spent amount to 0 (not offered when 0 is already spent) [S30209].
   - Too many changes: wait about an hour [S30208]. The Marketing API
     allows 10 changes to account spend fields per day [S30211].
3. Campaign spending limit [S30206][S30210]:
   - An adjustable cap on what one campaign can spend; ad sets and ads
     stop when it is reached, with a notification. It does not alter
     delivery before then.
   - With Advantage+ campaign budget on, a campaign lifetime budget
     takes its place; the two are not compatible.
   - Changes save in about 15 minutes.

Overshoot: Meta's help page says that "when spending reaches the limit,
your ads pause, and the account stops spending" and says nothing on how
far spend can run past the limit before the pause [S39408]. No figure
for that is written on the help page or the Marketing API pages read on
2026-12-14; treat "how much can run over" as [unverified]. Do not quote
a percentage or amount from a blog. Set the limit below the client's
true ceiling and read `amount_spent` against `spend_cap` daily.

Rule: the strictest cap wins. A campaign that stops early with budget
left has hit a campaign limit, an account limit or Meta's daily limit;
check them in that order.

## Marketing API rate limits (page updated 19 August 2026)

Tiers: a new app has Limited access (labelled Development before);
Full access follows after 500 or more calls in the past 15 days with
an error rate under 15% on the last 500 calls [S30211].

- Ad account call score: a read counts 1, a write 3. Limited tier:
  maximum score 60, decay 300 seconds, blocked 300 seconds. Full
  tier: maximum score 9,000, decay 300 seconds, blocked 60 seconds
  (errors 17 and 613) [S30211].
- Create and edit calls on campaigns, ad sets and ads: 100 requests
  per second per app and ad account (error 613, subcode 5044001).
- The same object can be edited once every 30 seconds by default
  (subcode 4841018); retry no sooner than 30 seconds apart.
- Ad set budget changes: 4 per hour per ad set; blocked for an hour
  after that (subcode 1487632).
- Account spend fields (spend_cap and spend_cap_action): 10 changes
  per day (error 17, subcode 1885172).
- Hourly business-use-case quotas per ad account, Full access: ads
  management 100,000 plus 40 per active ad; insights 190,000 plus 400
  per active ad. Limited tier: 300 and 600. Custom audiences: Full
  access at least 190,000 and at most 700,000; Limited 5,000 plus 40
  per active audience.
- Ad creation depends on the daily spend limit (subcode 1487225).
- Read the headers X-Ad-Account-Usage, X-Business-Use-Case and
  X-FB-Ads-Insights-Throttle; back off before 100% use [S30211].

## API versions and their expiry dates (read 2026-12-14)

Two tables exist and they differ. State both when a client or tool is
on an old version [S39402][S39403][S39404].

| Version | Graph API table: expires | Marketing API table: expires |
|---------|--------------------------|------------------------------|
| v27.0 | not in the table | not set (released 4 Nov 2026) |
| v26.0 | not set (29 Jul 2026) | not set (29 Jul 2026) |
| v25.0 | 29 Jul 2028 | 23 Feb 2027 |
| v24.0 | 18 Feb 2028 | 10 Nov 2026 |
| v23.0 | 8 Oct 2027 | 9 Jun 2026 (past) |

- The Graph table read today lists v26.0 as its newest row, while the
  versioning guide says "The latest Graph API version is v27.0"; the
  Graph table is behind its own guide [S39404].
- Graph rule: "A version will no longer be usable two years after the
  date that the subsequent version is released." The Marketing API
  table gives shorter dates (v25.0: 23 Feb 2027). For an ads call the
  Marketing API table governs [S39403].
- Today (14 Dec 2026) a tool on Marketing API v24.0 is past its
  Marketing table expiry (10 Nov 2026). What an expired call returns is
  not stated: test it [unverified].

## Reporting limits

Breakdown mixes, async report jobs and header fields:
[meta-insights-breakdowns.md](meta-insights-breakdowns.md).

- Insights refresh every 15 minutes and stop changing 28 days after
  being reported; data can move for a couple of days after an ad ends
  [S30212].
- `date_preset=maximum` returns at most 37 months of data; a start
  date more than 37 months back is refused [S30213].
- From 10 June 2025, standard queries with breakdowns and a start date
  older than 13 months omit reach, frequency and cost per 1,000
  people reached. Asynchronous jobs can still fetch them, up to 10
  requests per ad account per day (header
  X-FB-Ads-Insights-Reach-Throttle) [S30212].
- Too much data in one call: error 100, subcode 1487534; shorten the
  date range, cut metrics or ad ids, avoid high-cardinality breakdowns
  at account level. Fetch unique metrics in a separate call.
- Insights calls count against app and account limits together; the
  app-level error is 4 (subcodes 1504022 and 1504039). Use batch
  requests, async jobs and `date_preset` where you can. A report run
  id expires after 30 days; asynchronous jobs can take up to an hour.

## Traps

- A 3 AED goal with a 5 AED daily budget; below 5 times the goal.
- Raising the account limit when a campaign limit is what stopped it.
- Editing one ad set budget five times in an hour from a script.
- Asking for 18-month reach with a breakdown on a synchronous call.
