# Questions D24: measurement (1 of 3) depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1 (selection)
A booking form asks for phone and Emirates ID. Which Clarity masking mode, and
why not Balanced?

Expected: Strict, or exclude the page. Balanced masks numbers and emails but
  not names or free text.

File: replay-and-heatmap-consent.md

### Q2 (expert)
You switch Clarity from Relaxed to Strict today. What happens to last week's
recordings?

Expected: Nothing: masking changes reach new recordings only, within about an
  hour; delete old ones.

File: replay-and-heatmap-consent.md

### Q3 (expert)
How do you prove Clarity sets no cookies for a visitor who declined?

Expected: Console metadata check shows DENIED; clear cookies, decline, see
  /collect calls but no _clck or _clsk cookie.

File: replay-and-heatmap-consent.md

### Q4 (selection)
A client has 30 key events used and wants a 31st. Options?

Expected: Archive an unused key event; configuration limit is 30 and cannot be
  passed on a standard property.

File: event-limits.md

### Q5 (expert)
An event named with 41 characters is marked a key event. Result?

Expected: Not processed as named; the appended _c pushes a key event name over
  40 so it is not reported as a key event.

File: event-limits.md

### Q6 (expert)
Why can an Arabic page URL breach the page_location limit sooner than an
English one?

Expected: Limits count the encoded URL; each Arabic letter percent-encodes to
  six characters.

File: event-limits.md

### Q7 (selection)
A click-to-WhatsApp button: which event?

Expected: A custom event such as click_whatsapp, not generate_lead;
  generate_lead is a finished form.

File: ga4-recommended-events.md

### Q8 (expert)
Which purchase parameter stops duplicate revenue when the thank-you page
reloads?

Expected: transaction_id; unique per order.

File: ga4-recommended-events.md

### Q9 (expert)
When is customer_type left out of purchase?

Expected: When unsure, for example a guest checkout; values are new or
  returning, 540-day window.

File: ga4-recommended-events.md

### Q10 (selection)
Client on Cloudflare, tags blocked, a server container already running. Which
gateway option?

Expected: Gateway with CDN plus server-side tagging, the option Google
  recommends.

File: clean-rooms-and-tag-gateway.md

### Q11 (expert)
A data owner shares a table into a BigQuery clean room. Problem?

Expected: Analysis rules can be set only on views; a shared table gives
  subscribers raw access.

File: clean-rooms-and-tag-gateway.md

### Q12 (expert)
What must be true of the two paths in the combined gateway setup?

Expected: Same origin and different paths, for example /scripts and /metrics.

File: clean-rooms-and-tag-gateway.md

### Q13 (selection)
Two spend levels and a meeting today, or 30 weeks and four levels: which curve?

Expected: Power curve with a range for the first; a mix model with adstock and
  Hill saturation for the second.

File: spend-for-target.md

### Q14 (expert)
Geometric adstock theta is 0.75. How much does it inflate spend in the long run?

Expected: 1 / (1 - 0.75) = 4 times.

File: spend-for-target.md

### Q15 (expert)
What does Hill gamma change, and what does alpha change?

Expected: Gamma moves the knee (inflexion); alpha bends the curve between S
  and L shape.

File: spend-for-target.md

### Q16 (selection)
Model says shift, lift test says no clear lift. Which decides cause?

Expected: The lift test; the model gives budget shape and is calibrated to
  tests.

File: reading-method-results.md

### Q17 (expert)
The tool returns hold. What does it mean?

Expected: Chance of gain under 80 per cent; evidence did not clear the bar,
  not that the channel is fine.

File: reading-method-results.md

### Q18 (expert)
Why is a MMM ROAS without an interval a defect?

Expected: Mix models give credible intervals by design; quote the range.

File: reading-method-results.md

### Q19 (selection)
Board month-end figures versus a launch-week pacing dashboard: which export?

Expected: Daily for the board; streaming for pacing, approved for cost.

File: ga4-bigquery-and-api.md

### Q20 (expert)
A standard property keeps passing 1 million events a day. What happens?

Expected: Daily export is paused, missed days are not reprocessed; email
  notice names the date.

File: ga4-bigquery-and-api.md

### Q21 (expert)
Why not report from events_intraday?

Expected: Best-effort staging table that may miss late events; use
  events_YYYYMMDD.

File: ga4-bigquery-and-api.md

### Q22 (selection)
Client wants a three-year Google Ads trend inside GA4. Answer?

Expected: Not possible: Ads data in Analytics sits in a rolling 36-month
  window; use Ads reporting.

File: ga4-data-settings.md

### Q23 (expert)
Retention options on a standard property and what is 360 only?

Expected: 2 or 14 months; 26, 38 and 50 months are 360 only.

File: ga4-data-settings.md

### Q24 (expert)
Lookback windows for key events?

Expected: Acquisition events 30 days (or 7); others 90 days (or 30 or 60).

File: ga4-data-settings.md

