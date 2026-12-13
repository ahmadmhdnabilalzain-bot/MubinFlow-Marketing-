# Retention, uninstalls and stability

Verified: 2026-12-10.

Use when installs grow but active users do not, or when a client asks
why users leave.

## Measures

- Retention by cohort: the share of an install cohort active on day 1,
  7, 30. Use cohorts by acquisition source and week, not a blended
  average. [judgment]
- Uninstall rate by cohort, from the partner's silent-push method.
  Detected late (days), so read it by cohort, not by day. [S37][S38]
- Stability: Play defines bad behaviour thresholds; at 1.09 per cent
  of daily users with a user-perceived crash and 0.47 per cent with a
  user-perceived ANR, the app is likely to be less discoverable on
  Play, and a warning may show on the listing. [S31]
- Store ratings and reviews feed Apple search ranking with downloads.
  [S9]

## Diagnose in this order

1. **Is it a data problem?** Check the SDK, event names and consent
   gating before changing anything
   ([attribution-partners](attribution-partners.md)).
2. **Is it one source?** Split day-1 retention by channel; a source
   with high installs and very low retention points to fraud or wrong
   targeting. [judgment]
3. **Is it the first session?** Watch the onboarding funnel; users who
   do not reach the first value action in session one rarely return.
   [judgment]
4. **Is it stability?** Compare crash and ANR rates to S31 thresholds,
   by device and OS. [S31]
5. **Is it permission and message fatigue?** Check opt-out and
   uninstall after push bursts
   ([push-and-in-app-messages](push-and-in-app-messages.md)). [judgment]
6. **Is it the market?** Seasonal drops (summer travel, Ramadan hours)
   compare to the same weeks last year. [judgment]

## Levers (judgment)

- Shorten time to first value; remove registration before value where
  the sector allows.
- Lifecycle messages at days 1, 3, 7 aimed at the first habit.
- Win-back for lapsed users with a deep link to the last-used screen
  ([deep-links](deep-links.md)); engagement campaigns on Google can
  target installed users. [S25]
- Reply to store reviews in the review's language; fix and tell the
  user in the reply.
- Ask for a rating after a success moment, never after an error.

## Targets

Retention benchmarks vary widely by category and country; this pack
read no primary benchmark page. Set the target from the client's own
last three cohorts and improve by a step, not by a market average.
[judgment]

## Failure modes

- Celebrating installs while the cost per retained user rises.
- Win-back push to users who uninstalled (no token; wasted).
- Rating prompts that fire on a bug report.

## Worked mini-example (fictional)

Rimal Roastery app: day-7 retention 14 per cent for Meta installs and
31 per cent for Apple Ads brand installs. Spend on Meta is cut by a
third and moved to creative that shows the reorder feature; the
cohort is re-read after four weeks. [judgment]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
