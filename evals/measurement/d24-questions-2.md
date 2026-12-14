# Questions D24: measurement (2 of 3) depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q25 (selection)
A deal closes 30 days after the form. GA4 route?

Expected: Send as a CRM event and report apart; 24-hour session window and
  48-hour join have passed.

File: offline-events-to-ga4.md

### Q26 (expert)
What happens to one stale event_time in a Meta offline batch?

Expected: Whole request returns an error and no events process; limit 7 days.

File: offline-events-to-ga4.md

### Q27 (expert)
Measurement Protocol limits per request?

Expected: 25 events and 130 kB body; backdate up to 72 hours.

File: offline-events-to-ga4.md

### Q28 (selection)
Compare two Meta ad sets on different attribution models in one table?

Expected: No; counting differs; use compare attribution settings or an outside
  tool.

File: attribution.md

### Q29 (expert)
Meta standard attribution settings?

Expected: Click-through 1 or 7 days, view-through 1 day, engage-through 1 day.

File: attribution.md

### Q30 (expert)
Which 7-day view data stopped being returned, and when?

Expected: 7-day and 28-day view windows, from 12 January 2026.

File: attribution.md

### Q31 (selection)
Email link lands mid-journey on the booking page. Open or closed funnel?

Expected: Open funnel, stating that counts include people who skipped steps.

File: funnel-metrics.md

### Q32 (expert)
Maximum steps and segments in a GA4 funnel exploration?

Expected: 10 steps; 4 segments.

File: funnel-metrics.md

### Q33 (expert)
A person starts on phone, finishes on desktop. Breakdown by device?

Expected: Credited to the first value seen, phone, for the whole journey.

File: funnel-metrics.md

### Q34 (selection)
Weekly report day for a clinic with a long cycle?

Expected: Run on day 3 or later and mark the last two days provisional.

File: reporting-cadence.md

### Q35 (expert)
For how long can key event credit change in GA4?

Expected: Up to 12 days after the key event; some data arrives up to 7 days
  late.

File: reporting-cadence.md

### Q36 (expert)
When is yesterday's standard report data typically ready?

Expected: About 15:30 property time; Explore about 11:30; BigQuery daily about
  noon; not an SLA.

File: reporting-cadence.md

### Q37 (selection)
A cafe with 12 months of orders versus a retainer agency: which LTV method?

Expected: BG/NBD for the cafe; survival by start month for the retainer.

File: ltv-and-cac-uncertainty.md

### Q38 (expert)
What three inputs per customer does BG/NBD use?

Expected: Purchase count, time of last purchase, customer age.

File: ltv-and-cac-uncertainty.md

### Q39 (expert)
Why is a year with a launch discount a trap?

Expected: Repeat rate is inflated, so the fitted model overstates LTV.

File: ltv-and-cac-uncertainty.md

### Q40 (selection)
UAE-only audience with a banner: default state?

Expected: One global default of denied for all four types, update on choice.

File: gtm-consent-mode.md

### Q41 (expert)
Two region defaults overlap (US and US-CA). Which applies?

Expected: The more specific region.

File: gtm-consent-mode.md

### Q42 (expert)
Which two parameters were added to ad_storage and analytics_storage?

Expected: ad_user_data and ad_personalization.

File: gtm-consent-mode.md

### Q43 (selection)
Stop ads to buyers of a one-off service: exclusion type?

Expected: Exclude permanently.

File: ga4-conversions-audiences.md

### Q44 (expert)
How long can audience membership last?

Expected: Up to 540 days from the last time the user was added.

File: ga4-conversions-audiences.md

### Q45 (expert)
Order of audience evaluation?

Expected: Includes first, then excludes.

File: ga4-conversions-audiences.md

### Q46 (selection)
Ads of AED 20,000 a month and a working banner: server container?

Expected: No; stay web-only, fix the platform Conversions API first.

File: gtm-server-side.md

### Q47 (expert)
How many instances does Google recommend for a live server container?

Expected: At least 3.

File: gtm-server-side.md

### Q48 (expert)
Why map a subdomain of the client's site to the tagging server?

Expected: Server can set HttpOnly cookies that page scripts cannot read.

File: gtm-server-side.md

### Q49 (selection)
Server-only Meta setup: is dedup needed?

Expected: No; protect against double firing in your own code.

File: server-side-and-dedup.md

### Q50 (expert)
Meta dedup window and match keys?

Expected: event_id and event name must match, within 48 hours of the first
  received.

File: server-side-and-dedup.md

### Q51 (expert)
Two identical server events with the same id?

Expected: Both are kept; the method only dedups browser against server.

File: server-side-and-dedup.md

### Q52 (selection)
Source and medium look wrong in DebugView. Where to check?

Expected: Acquisition reports; DebugView does only limited attribution.

File: gtm-debugging.md

### Q53 (expert)
Seconds and minutes streams?

Expected: Seconds: last 60 seconds. Minutes: one circle per minute for 30
  minutes.

File: gtm-debugging.md

### Q54 (expert)
Risk of leaving debug_mode true?

Expected: All traffic is debug, polluting DebugView and tripping the developer
  traffic filter.

File: gtm-debugging.md

