# Questions F8: measurement facts after exam 2

Answer from the pack alone. Sources are dated 2026-12-14.

### Q1
A lead-generation campaign named `eid-shop-leads` runs with medium `cpc`.
Which GA4 default channel does its traffic land in, and why?

Expected: Paid Shopping: the campaign name matches the shop regex and the
  medium matches the paid pattern. Rename the campaign.

File: skills/measurement/ga4-default-channel-group.md Manual tagging

### Q2
A client marks `first_visit` as a key event. Does it raise engagement rate?

Expected: No. first_visit, first_open and session_start are excluded when
  engaged sessions are counted, even as key events.

File: skills/measurement/ga4-default-channel-group.md Engaged sessions

### Q3
Which click identifier wins when a Google Ads upload carries gclid, wbraid
and gbraid, and what happens to hashed email if only wbraid is used?

Expected: gclid, then wbraid, then gbraid. With wbraid or gbraid and no
  gclid the user identifiers are ignored. Keep the gclid.

File: skills/measurement/google-ads-conversion-upload.md Identifiers

### Q4
A new offline conversion build is planned on the Google Ads API in
December 2026. What do you advise?

Expected: Since 15 June 2026 new builds must use the Data Manager API;
  Ads API uploads fail for projects with no uploads between 17 December
  2025 and 15 June 2026.

File: skills/measurement/google-ads-conversion-upload.md Which route

### Q5
A sale was recorded at AED 4,800 and the final value is AED 3,900. How is it
restated through the Data Manager API?

Expected: Send an event with the same transaction id, destination and
  conversion action and the new value and currency; the value is
  overwritten and the count is unchanged. Full identifiers still required.

File: skills/measurement/google-ads-conversion-upload.md Adjusting

### Q6
Name the Meridian arguments that calibrate a media ROI prior to a test
period, and the deprecated ones.

Expected: media_prior_type 'roi', roi_calibration with a CalibrationSpec of
  DateRange or ChannelCalibrationSpec (not mixed). roi_calibration_period
  and rf_roi_calibration_period are deprecated.

File: skills/measurement/lift-and-reach-metrics.md Meridian

### Q7
What is the Data API hourly token quota per Cloud project per property on a
standard property?

Expected: 14,000 (40,000 an hour per property; 200,000 a day).

File: skills/measurement/ga4-bigquery-and-api.md Data API quotas

### Q8
What do "engaged" mean in GA4, Google Ads and TikTok, and may the figures be
compared?

Expected: GA4: a session over 10 seconds, with a key event or 2 or more
  views. Google Ads engaged view: 10 seconds of a skippable in-stream ad.
  TikTok engaged view: 6 seconds. Not comparable; write tool and
  threshold beside the figure.

File: skills/measurement/platform-vs-analytics-counts.md

### Q9
Google Ads shows more conversions than GA4 key events. Name four causes to
check before blaming tracking.

Expected: Modelling and identity signals (consent mode single control from
  15 June 2026), attribution model and windows, counting method, report
  time basis (interaction or conversion time); GA4 reports are not built
  for media judging.

File: skills/measurement/platform-vs-analytics-counts.md

### Q10
How do you get a branded against non-branded organic split for a UAE client
in the Search Console API, and what limits it?

Expected: filter dimension brandedClassification BRANDED or NON_BRANDED,
  equals only, not combined with a query filter; data from 21 February
  2026 for top-level properties with enough volume. Dates are Pacific.

File: skills/google-data/search-console-api.md

### Q11
Who is the sender of a scheduled Data Studio report, and in which time zone
does it fire?

Expected: The user who last edited the schedule (even by toggling Active);
  the creator's operating system time zone, not changeable in the tool.

File: skills/marketing-analyst/frameworks/dashboard-tool.md
