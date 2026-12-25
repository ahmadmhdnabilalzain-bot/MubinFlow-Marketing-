# App cohort and retention analytics

Use for install-to-value questions in UAE apps (delivery, banking,
fitness, retail). Attribution partners and SKAN are in
[app ads](../../../ppc-specialist/library/app-ads/attribution-partners.md).

Decision rule: judge acquisition by day-7 and day-30 retention and
revenue per install of each install cohort, not by installs and cost
per install alone.

## Method
- Cohort = users grouped by install date (or first-open week) and by
  source. Retention at day N = share of the cohort active on day N
  (classic) or on or after day N (rolling); state which.
- Starting point: day 1, 7, 14, 30 retention; activation rate (first key
  action within 24 hours); revenue per install at day 7 and 30.
- Read curves, not points: a healthy curve flattens; one that keeps
  falling has no core user.
- Compare cohorts of equal age only; a young cohort lacks later days,
  so do not average it in.
- Source: GA4 or Firebase retention reports for first-party data; the
  attribution partner for source (needs the owner when paid).

## Traps
- Survivorship: counting active users only; use the install count as
  the base.
- Mixing paid and organic: paid cohorts retain lower; split them.
- Reinstalls counted as new users.
- Privacy limits: iOS install data via SKAN is delayed and coarse;
  read cohorts in aggregate and say so.
- Ramadan and holiday cohorts differ; compare like with like.

## Choosing
- Cohort retention tables: fit all apps; first read.
- LTV curves by cohort: fit apps with revenue and 90 days of data.
- Funnels (install, signup, first key action): fit early-stage diagnosis.
- Survival (Kaplan-Meier) curves: fit when active status is censored.

## Worked figures
Invented: cohort of 4,000 installs from a Dubai campaign, 1,320 active
on day 7 (33.0 percent) and 640 on day 30 (16.0 percent). A cohort of
the same age from organic had 41.0 and 24.0 percent; the paid cohort
costs AED 14 an install, so cost per day-30 active user is AED 87.50.
Computed 2026-12-13; invented figures.

Sources: [S6222].
