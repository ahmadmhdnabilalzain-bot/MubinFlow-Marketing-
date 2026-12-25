# Questions D25: platform-specs depth

Answer from the pack alone. Dated 2026-12-14. Expert items are
marked (expert); selection items (selection).

### Q74 (selection)
Roadside billboard: film or frame?

Expected: Static or low motion frames with large type; not a 30-second film.

File: ads/dooh.md

### Q75 (expert)
Silent video limits.

Expected: 29.97 fps, MP4 or MOV, 7 MB, 8 10 15 or 30 seconds.

File: ads/dooh.md

### Q76 (expert)
What replaced standard enhancements?

Expected: Individual features set OPT_IN or OPT_OUT from API v22.0.

File: ads/meta-advantage-creative.md

### Q77 (selection)
Luxury client: defaults?

Expected: Nearly all generated features off.

File: ads/meta-advantage-creative.md

### Q78 (expert)
Why GET the ad back?

Expected: An unsupported opt-in is dropped silently.

File: ads/meta-advantage-creative.md

### Q79 (expert)
Why not use accepted maximum as delivered size?

Expected: Platforms scale down; ceilings differ from caps.

File: ads/ceilings-ads.md

### Q80 (selection)
LinkedIn video master?

Expected: 4:5 at 720 x 900 with a 9:16 cut for others.

File: ads/ceilings-ads.md

### Q81 (expert)
Which lines remain unverified?

Expected: Delivered sizes without a platform page.

File: ads/ceilings-ads.md

### Q82 (expert)
Instagram carousel publish limit conflict.

Expected: Rate-limit text says 100 with a carousel as one; carousel section
  says 50; use 50.

File: api-limits.md

### Q83 (selection)
Back-filling a year of posts?

Expected: Spread over days at the 50 figure.

File: api-limits.md

### Q84 (expert)
Google Ads account limits.

Expected: 3 enabled RSAs per ad group, 10,000 campaigns, 100 PMax campaigns.

File: api-limits.md

### Q85 (expert)
Rule on upscaling.

Expected: Never upscale to reach a ceiling.

File: delivery-ceilings.md

### Q86 (selection)
One Reel for four platforms?

Expected: Master 1080 x 1920, 30 fps, GOP 2 seconds, cut from it.

File: delivery-ceilings.md

### Q87 (expert)
When 4K?

Expected: Never for a film: 1080p is the ceiling, even on request.

File: delivery-ceilings.md

### Q88 (expert)
Gmail clip thresholds.

Expected: About 102 KB desktop, 20 KB iOS, 75 KB other mobile.

File: email.md

### Q89 (selection)
Dark-sensitive brand?

Expected: color-scheme light dark with tested pairs or light only.

File: email.md

### Q90 (expert)
Bulk sender rule above 5,000 a day.

Expected: One-click unsubscribe headers and monitor spam rate.

File: email.md

### Q91 (expert)
Which GOP serves several destinations?

Expected: Closed GOP of 2 seconds.

File: encoding-settings.md

### Q92 (selection)
UAE TV file frame rate?

Expected: 25 fps native; not converted.

File: encoding-settings.md

### Q93 (expert)
New audio codec listed by YouTube.

Expected: Eclipsa Audio.

File: encoding-settings.md

### Q94 (expert)
When not to use quick reference?

Expected: When a buy exceeds the spend trigger; open the paid file.

File: quick-reference.md

### Q95 (selection)
Instagram hashtags in ads?

Expected: Use 5.

File: quick-reference.md

### Q96 (expert)
Safe margins on 9:16?

Expected: Top 14, bottom 35, sides 6 percent as a working rule.

File: quick-reference.md

### Q97 (expert)
How to read a PDF the renderer cannot?

Expected: curl and pdftotext.

File: refresh-procedure.md

### Q98 (selection)
Before a launch: read what?

Expected: Paid file for the platform and the ceiling file.

File: refresh-procedure.md

### Q99 (expert)
Intervals.

Expected: Paid 90 days; organic and API 180; email 180.

File: refresh-procedure.md

### Q100 (expert)
Segment lengths.

Expected: 160 and 153 for 7-bit; 70 and 67 for UCS2.

File: sms-segments.md

### Q101 (selection)
Arabic offer to many numbers?

Expected: 70 characters, one part.

File: sms-segments.md

### Q102 (expert)
Effect of an emoji.

Expected: The whole message becomes UCS2.

File: sms-segments.md
