# Report and dashboard limits: tabs, cards, charts

Verified: 2026-12-14 on Google Analytics Help [S39216]. Read when a
client asks how many cards, charts or tabs a report, dashboard or
exploration may hold, or how many a user may save.

## Exact values (GA4 Explorations) [S39216]

- Visualizations (tabs) per exploration: up to 10.
- Dimensions and metrics per exploration: up to 20 and 20.
- Segments per exploration: up to 10. Filters per tab: up to 10.
- Explorations: up to 200 per user per property; up to 500 shared
  per property.
- Sampling: a query over 10 million events may be sampled; data
  thresholds can hide small groups (a yellow icon shows both).

## Cards per dashboard

- GA4 Help publishes no cap on cards per report or dashboard. Never
  quote one. Write "no limit published by Google" [S39216].
- Charts per page in Looker Studio: the marketing-analyst pack
  (`frameworks/reporting-tool-limits.md`) records that Google
  publishes none either, and that third-party figures conflict. Not
  re-read here [unverified].
- Rule: start with at most 10 charts per page and cut if a GA4 chart
  shows a quota error [judgment].

Other GA4 property limits are in [event limits](event-limits.md).
