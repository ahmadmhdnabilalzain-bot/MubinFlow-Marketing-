# Attribution settings and why platforms disagree

Verified: 2026-12-06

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
- Meta: the click and view windows are listed in the attribution file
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
