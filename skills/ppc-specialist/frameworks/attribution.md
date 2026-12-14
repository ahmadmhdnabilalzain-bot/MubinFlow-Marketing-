# Attribution settings and why platforms disagree

Verified: 2026-12-14

Use when the platform report, analytics and the client's records give
different numbers. Definitions of models live in the
[measurement pack](../../measurement/SKILL.md).

## What each platform counts

- Google Ads offers data-driven and last click; first click, linear,
  time decay and position-based are no longer supported
  [S39]. Data-driven attribution is recommended with about 200
  conversions and 2,000 interactions in 30 days, though not a hard
  minimum [S40].
- Google windows: click-through default 30 days (1 to 90); engaged-view
  default 3 days; view-through default 1 day [S41].
- Meta: the windows are in the section below and in the attribution file
  of the [measurement pack](../../measurement/SKILL.md); use that list.
  Results are not comparable across ad sets with different settings
  [S5].
- LinkedIn: windows of 1, 7, 30 or 90 days; default and recommended 90
  click and 90 view, but older pages said 30 and 7, so read the setting
  on the account [S71].

## Why numbers disagree

1. Different windows and models (7-day click against 30-day
   click).
2. View-through counted by one platform and not by the others.
3. Each platform claims the sale; the sum exceeds the real total.
4. Browser blocking and consent reduce analytics but not server events.
5. Offline outcomes (booking, delivery, payment) arrive later.

## Procedure to reconcile

1. Fix a reporting window and record each platform's setting.
2. Put the client's record (sheet, CRM, store) in one table by day.
3. Compare each platform's count with the record. Compute
   gap = platform / record - 1.
4. Spend against the invoice follows the data-quality checklist in the
   [measurement pack](../../measurement/SKILL.md). For conversions, the
   tolerance table in the same file applies (platform claims against orders, and
   analytics against orders): within it, report both and use the record
   for decisions; above it, find the cause (duplicates, spam, windows)
   before reporting.
5. Use blended efficiency (revenue over total marketing) as the
   top-level control, and platform ROAS as a relative guide
   ([break-even](break-even.md)).

## Decision rules

- Choose the window to match the sales cycle: 7-day click for a
  one-click purchase; 30 days and longer for B2B or high-consideration
  services [judgment].
- Do not change attribution settings mid-test; it moves the baseline.
- Never sum conversions across platforms to report a total.

## Worked mini-example: Tharwa Advisory

Sales cycle 30 to 60 days. LinkedIn reports 14 leads at 90-day click;
the CRM shows 9 booked discovery calls from LinkedIn sources. Report
9 as the result, 14 as platform-reported, and say the gap of 56% is
mostly form submissions that never booked. Fix by importing booked
calls as the optimisation event.

## Changing the model: what moves (read 2026-12-14)

- Data-driven is the default for most Google conversion actions and
  every action is eligible; 200 conversions and 2,000 interactions in
  30 days is advice, not a gate [S13300].
- After a change expect fractional conversions, a dip in the newest
  days (credit arrives with a time lag) and credit shifting between
  campaigns [S13301]. Wait out "Avg. days to conversion" in the path
  metrics report before judging.
- Bids and targets must follow the model. Add "Conversions (current
  model)" and "Cost / conv. (current model)", exclude the newest two
  weeks, take the percentage change in cost per conversion and move
  each campaign's Target CPA by that same percentage. Google's own
  example: 1.25 to 0.89 is a 29% fall, so lower the target 29%
  [S13301]. For Target ROAS use the value columns the same way.
- Skipping this step bids too low on the lower-funnel brand campaign
  and too high on the upper-funnel campaign (Google's own case).

## Meta's own settings (read 2026-12-14)

- Three models: standard, incremental and custom. Standard windows are
  1-day or 7-day click, 1-day view and 1-day engage-through (any
  non-link click, or a video played 5 seconds) [S13304]. Older
  accounts may still show prior click and engage definitions.
- Results in the overview table cannot be compared across ad sets with
  different models; use the compare-attribution-settings feature, or
  the external tool [S13304]. Set one model per test.
- iOS 14 and later app campaigns report 1-day or 7-day click, or
  Apple's SKAdNetwork; not every setting is offered [S13304].

## Traps

1. Switching model and target in two steps, so a month of data is
   unreadable. Change both on one date and write the date down.
2. Comparing a data-driven month with a last-click month in a report.
3. Reading fractional conversions as tracking errors.
4. Using the platform's longest window to flatter a short sales cycle.

## Choosing

- Data-driven, default: fits accounts with steady conversions and
  several touches (search plus video plus Demand Gen). Does not fit an
  account under about 30 conversions a month; there it adds noise.
- Last click: fits a tiny account, a one-touch brand search build, or
  a test that needs the same count as the record. Hides upper funnel.
- Platform view against the client's record: always report both; use
  the record for money decisions.
- Window: 7-day click for impulse purchase; 30 days or longer for
  clinics, education and B2B [judgment].
