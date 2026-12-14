# GA4 data settings: retention, signals, attribution, identity

Verified: 2026-12-13; retention and attribution pages re-read
2026-12-14 [S14321][S14322]. Each setting is from Google's help page named by
its source id. Limits differ for 360; this pack covers standard
properties, which is what a UAE small business has.

Use when setting or auditing the Data collection, Data display and
Attribution settings of a property, or when a number moved after
someone changed one.

## Map

Sections in order: retention; Google signals; reporting identity;
attribution settings; thresholds and sampling; behavioural modelling;
data freshness; change log rule; failure modes.

## Data retention

- Standard property: user-level and event-level data 2 or 14 months;
  the choice also governs key event data [S4101]. Longer periods
  (26, 38, 50 months) exist only in 360 [S4101].
- It affects explorations and funnel reports only; standard aggregated
  reports are not touched [S4101]. Age, gender and interest data keep
  2 months whatever the setting [S4101].
- A change waits 24 hours and can be reverted in that time; cutting
  the period deletes at the next monthly run, while lengthening
  applies to data not yet deleted [S4101].
- Decision rule: set 14 months on day one for every property. A
  property left at 2 months cannot run year-on-year explorations.
  Trap: setting it after 2 months have
  passed does not bring back what was already deleted [S4101][judgment].
- A property that crosses the Large or XL event limit has event data
  cut to 2 months and older data permanently deleted; administrators
  get a warning email first [S4101]. For a UAE client this is a large
  ecommerce store only; watch the warning email address.

## Google signals

- Enriches demographics and interests and gives cross-device data for
  signed-in users who have Ads Personalization on; data expires at 26
  months or the shorter retention [S4115].
- Regions can be switched on or off one by one [S4115]. Google signals
  data is not exported to BigQuery, so event counts per user differ
  between Analytics and BigQuery [S4115][S4107].
- Decision rule: for a UAE client whose privacy notice does not name
  Google signals, leave it off; turning it on adds thresholding to
  reports that use it [S4106][judgment]. Depart when the client needs
  demographics and the notice and consent banner cover it. Hand the
  wording to the compliance pack; this pack states no legal position.

## Reporting identity

- Options: Blended (User-ID, then device ID, then modelling),
  Observed (User-ID, then device ID), Device based (device ID only)
  [S4105]. Editor or above sets it; switching does not change
  collection and loses nothing permanently [S4105].
- Blended and Observed need User-ID to give their benefit, and enough
  signed-in users or reports are thresholded [S4105][S4106].
- Decision rule: Device based for a site with no login; Blended where
  login exists and consent modelling is eligible. Trap: choosing
  Blended without User-ID and wondering why thresholds appear.
- User-ID: your own unique ID per person, sent consistently at login;
  the same ID for two people merges them [S4145]. Never send an email
  or phone number as the ID; send an internal key [S4110][judgment].
  Length limit 256 characters [S4110].

## Attribution settings

Admin, Data display, Events, Attribution settings; Marketer or above
[S4104]. Three controls:

1. Reporting attribution model: data-driven, paid and organic last
   click, or Google paid channels last click. First click, linear,
   time decay and position based were removed in November 2023
   [S4104][S4116]. Changing it applies to history and to the future
   and reaches every report that uses event-scoped traffic dimensions
   (Source, Medium, Campaign, Default channel group) [S4104]. Session
   and first-user dimensions are unaffected [S4104].
2. Channels that can receive credit: Google paid channels only, or
   paid and organic. Applies going forward and to all linked Google
   Ads accounts, and can change Ads bidding conversions in days
   [S4104]. Paid and organic is web only; app conversions always use
   Google paid channels [S4104].
3. Key event lookback window: acquisition events (`first_open`,
   `first_visit`) 30 days, switchable to 7; every other key event 90
   days, switchable to 30 or 60 [S4104]. Applies to all models and to
   session attribution [S4104]. Applies going forward only.

- All models give direct visits no credit unless the whole path is
  direct [S4116]. Data-driven gives fractional credit that sums to 1
  per key event, so counts show decimals [S4104].
- Decision rule: paid and organic channels, data-driven, 90 days for
  a purchase with a long consideration (clinic, car, property-adjacent
  services) and 30 days for impulse retail or food [judgment]. State
  the window beside every figure ([attribution](attribution.md)).
- Trap: changing the model mid-month and then comparing the month with
  the last. Change on the first day of a month, log it, and restate.

## Thresholds and sampling

- Data thresholds are system defined and cannot be adjusted. They hit
  demographics, audiences built on demographics, and search query
  rows [S4106]. A wider date range or BigQuery export lowers the
  chance of a withheld row [S4106].
- Explorations sample above 10 million events a query; 100,000 rows
  and 10 million cells cap an export [S4111].
- Decision rule: for a report that must be complete, use the BigQuery
  export, not an exploration ([ga4-bigquery-and-api](
  ga4-bigquery-and-api.md)).

## Behavioural modelling

- Eligible when the property has at least 1,000 events a day with
  `analytics_storage` denied for 7 days, and at least 1,000 daily
  users with it granted on 7 of the previous 28 days; meeting this
  does not guarantee eligibility [S4117].
- It switches on by itself and is selectable under Blended identity
  [S4117]. Most UAE small-business properties will not qualify; report
  observed counts as a floor ([consent-and-privacy](
  consent-and-privacy.md)).

## Data freshness

- Realtime within minutes; standard intraday 2 to 6 hours; processing
  can take 24 to 48 hours and figures may change in that time [S4141].
- Rule: never report yesterday's key events to a client before noon
  the next day without the line "may change for 48 hours" [S4141].

## Change log rule

Every change to retention, signals, identity, attribution, filters,
streams or key events goes in a dated log kept by the agency: what,
who, why, and the reports it can move. The property's own Change
History shows who, but not why [judgment].

## Failure modes

1. Retention left at 2 months; no year-on-year.
2. Attribution model changed mid-month; trend breaks.
3. Lookback window shortened after a launch; key events fall for no
   marketing reason.
4. Signals on, privacy notice silent.
5. Blended identity with no User-ID; thresholds everywhere.
6. Exploration used for a board figure; sampled or thresholded.

## Read again on 2026-12-14

- Retention [S14321]: user-level data 2 or 14 months on a standard
  property (key event data follows it); other event data may be 2 or
  14 months, with 26, 38 and 50 months for 360 only. Google signals
  data lasts at most 26 months whatever the setting, and Google Ads
  data inside Analytics sits in a rolling 36-month window, so a report
  that spans more shows zero Ads metrics for older days. Large and XL
  properties are held to 2 months.
- Attribution page [S14322]: the three settings are unchanged (model,
  channels, key event lookback of 7 or 30 days for acquisition events,
  30, 60 or 90 for others). It now also describes a central place to
  manage conversion settings across Analytics and Ads, offered to
  some properties only, and says the model change reaches history.
  Data-driven for paid and organic began on 1 November 2021 and the
  rule-based models on 14 June 2021, so earlier dates show partial
  data.

## Choosing

- New property for a UAE small business: retention 14 months,
  Google signals off, Device-based identity until User-ID exists,
  data-driven with paid and organic channels, 90-day lookback; log it.
- Impulse retail or food: 30-day lookback; start with 30 and compare.
- Long-cycle service with an enquiry form: keep 90 days and add the
  CRM lead events so late conversions land.
- Client wants a three-year Ads trend inside Analytics: refuse; use
  Google Ads reporting for the part beyond 36 months [S14321].
- Client wants demographics: the cost is thresholding and a privacy
  notice that names signals; decide with the compliance pack.
