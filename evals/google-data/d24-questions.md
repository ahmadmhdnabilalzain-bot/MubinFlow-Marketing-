# Questions D24: google-data depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1 (selection)
Need all dentists in a district named in words: Nearby or Text Search?

Expected: Text Search with paging; Nearby returns at most 20.

File: places-nearby-search.md

### Q2 (expert)
Spacing of circle centres for a grid sweep with radius r?

Expected: About 1.4 r so circles overlap with no gap.

File: places-nearby-search.md

### Q3 (expert)
What is the radius default and range?

Expected: Default 0.0, which must be raised; range 0 to 50,000 metres.

File: places-nearby-search.md

### Q4 (selection)
2,000 places need rating and hours: Enterprise search or per-place Details?

Expected: Search page of 20 costs USD 0.035; 20 Details at Enterprise cost USD
  0.40; price both.

File: places-cost-and-quota.md

### Q5 (expert)
Nearby Search Pro price tiers per 1,000?

Expected: 32, 25.60, 19.20, 9.60, 2.40 by volume band; 5,000 free.

File: places-cost-and-quota.md

### Q6 (expert)
Is a USD 200 monthly credit on the pricing page?

Expected: No.

File: places-cost-and-quota.md

### Q7 (selection)
Query run from a cloud server in Frankfurt returns local places. Fix?

Expected: Send locationBias or locationRestriction, or name the area; default
  is IP bias.

File: places-text-search.md

### Q8 (expert)
Does locationBias work when textQuery names a place?

Expected: No; an explicit place in the text overrides it.

File: places-text-search.md

### Q9 (expert)
What do locationRestriction and locationBias accept?

Expected: Restriction a rectangle only; bias a rectangle or circle; not both.

File: places-text-search.md

### Q10 (selection)
Find channel from a typed handle: which call?

Expected: channels.list with forHandle, 1 unit, not search.list.

File: youtube-quota.md

### Q11 (expert)
Daily buckets?

Expected: 10,000 units shared; search.list and videos.insert 100 calls each.

File: youtube-quota.md

### Q12 (expert)
When does the quota reset, in UAE time?

Expected: Midnight Pacific; 11:00 or 12:00 UAE time depending on daylight
  saving.

File: youtube-quota.md

### Q13 (selection)
Did the fix work after three days: which data?

Expected: CrUX History or weekly points; the 28-day window still holds old
  loads.

File: pagespeed-metrics.md

### Q14 (expert)
How often is CrUX data updated?

Expected: Daily at about 04:00 UTC, no SLA; a 28-day rolling aggregate.

File: pagespeed-metrics.md

### Q15 (expert)
Why does collectionPeriod always show 28 days?

Expected: It names the window aggregated, not the span of data.

File: pagespeed-metrics.md

### Q16 (selection)
Field verdict and history for a report: which API?

Expected: CrUX API, with PageSpeed for lab diagnosis.

File: pagespeed-api.md

### Q17 (expert)
CrUX API rate limit?

Expected: 150 queries a minute per Cloud project, free, cannot be paid up.

File: pagespeed-api.md

### Q18 (expert)
What does Google plan for real-world data in PageSpeed Insights?

Expected: To discontinue it in favour of the CrUX API and History API.

File: pagespeed-api.md

### Q19 (selection)
Client asks for a spreadsheet of competitor names and ratings. Answer?

Expected: No; give place IDs and analysis; terms bar saving names and reviews.

File: places-terms.md

### Q20 (expert)
Terms position on training or testing a model on Places content?

Expected: Not allowed: no use to improve, train, test, validate or fine-tune
  models.

File: places-terms.md

### Q21 (expert)
How long may Places latitude and longitude be cached?

Expected: 30 consecutive calendar days; place IDs may be cached.

File: places-terms.md

### Q22 (selection)
Client wants a competitor engagement-rate league table. Answer?

Expected: Do not publish a calculated table; policy bars derived metrics; give
  raw counts with read date.

File: youtube-terms-errors.md

### Q23 (expert)
How long may non-authorised statistics be stored?

Expected: 30 days, then delete or refresh.

File: youtube-terms-errors.md

### Q24 (expert)
What must be checked for embedded videos?

Expected: Made For Kids status; tracking off for designated videos.

File: youtube-terms-errors.md

### Q25 (selection)
Need a rating and count for 30 places: which mask?

Expected: Enterprise fields without reviews; adding reviews prices at
  Atmosphere.

File: places-details-photos.md

### Q26 (expert)
May a photo name be cached?

Expected: No; it can expire; take it from a fresh response.

File: places-details-photos.md

### Q27 (expert)
Size limits for place photos?

Expected: maxHeightPx and maxWidthPx 1 to 4800; up to 10 photos per place.

File: places-details-photos.md

