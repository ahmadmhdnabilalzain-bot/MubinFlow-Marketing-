# Engagement and engaged-view per tool, and why platform and GA4 differ

Verified: 2026-12-14 on Google's key events page [S31426], engaged
session page [S31401] and the windows already read for
[attribution](attribution.md) [S64][S69][S16502][S14327][S16503].

Read when a client mixes "engaged", "engaged view" and "engagement"
across tools, or asks why Google Ads, Meta or TikTok shows more
conversions than GA4. Method for reconciling two reports is in
[reconciling reports](reconciling-reports.md); the tolerances are in
the [data-quality checklist](data-quality-checklist.md).

## One word, five meanings

- **GA4 engaged session**: longer than 10 seconds, or has a key event,
  or has 2 or more page or screen views; `first_visit`, `first_open`
  and `session_start` do not count even as key events [S31401]. It is
  a property of a visit, not of an ad.
- **GA4 engaged-view window**: default 3 days, any whole 1 to 30 days
  since 11 August 2026; click-through any whole 1 to 90 [S37004]. See
  [GA4 attribution settings](ga4-attribution-settings.md).
- **Google Ads engaged view**: a viewer watched a skippable in-stream
  video ad for 10 seconds (or all of it if shorter) without clicking,
  then converted; default window 3 days, range 1 to 30; view-through
  default 1 day [S68][S69].
- **TikTok engaged view**: 6 seconds watched; a conversion is credited
  to one touch only: click, view or engaged view [S16502].
- **Meta**: the reporting API lists a 1-day engaged-view window; Ads
  Manager's standard model offers engage-through 1 day [S4][S14327].
  Meta's own definition of "engagement" for a post was not re-read
  today [unverified]; use [KPIs: reach and engagement](
  kpi-reach-engagement.md) for the rate definitions.
- **Snapchat**: since November 2024 Snap sends 5-second video views to
  measurement partners as clicks [S16503].

Rule: a number labelled "engaged" is only comparable inside one tool.
A GA4 engaged-session rate and a TikTok engaged view share measure
different events with different thresholds (10 seconds on a visit, 6
seconds on a video). Write the tool and the threshold beside the
figure.

## Why the platform count differs from GA4

Google lists these causes when key events and Google Ads conversions
disagree [S31426]:
1. **Identity**: before 15 June 2026 collection of Google Ads cookies
   and IDs by the GA tag depended on both the Google signals setting
   and consent mode ads settings; from 15 June 2026 consent mode is
   the single control. Compare periods either side of that date with
   care.
2. **Modelling**: Google Ads conversions use several identity signals
   and behavioural modelling; GA4 key events are observed.
3. **Attribution settings**: which channels can get credit, the
   attribution model, the conversion window against the key event
   lookback window, and the counting method (every or one) differ by
   product. Key event settings sit in Admin; Ads conversion settings
   in Advertising, Conversion management.
4. **Report view**: reporting scope, and interaction time against
   conversion time.
5. **Purpose**: GA4 Reports and Explore are built for acquisition,
   behaviour and journeys, not for judging media; use the
   conversion performance report for media [S31426].
6. Google Ads conversions created from a key event are one web and one
   app conversion per linked account, and are not exported to BigQuery
   [S31426].

No percentage gap is published on the pages read; do not quote one.
Measure the client's own gap over 28 days and keep it in the plan
[judgment]. Meta, TikTok and LinkedIn gaps rest on windows and view
credit that GA4 never counts (GA4 credits a visit, not a view) [judgment
from the windows above].

Worked case: a Dubai retailer sees 120 Google Ads conversions and 85
GA4 key events for May. Check in order: same conversion action on both
sides; counting every against one; 30-day click window against GA4's
90-day lookback for non-acquisition events; conversion time against
interaction time; consent mode share of denied users. Done when each
step has moved the gap or been ruled out, in writing.
