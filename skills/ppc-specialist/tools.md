# Tools the PPC specialist operates

Verified: 2026-12-06

Access arrives through the client's access checklist as granted roles;
never a shared login. Work from exports. Each entry: use, reports,
limits, API, pitfalls.

## Google Ads and Google Ads Editor

- Use: build and edit Search, Performance Max, Shopping, Demand Gen,
  YouTube campaigns; bulk edits in Editor, then upload.
- Reports that matter: search terms, auction insights, change history,
  conversion lag (days to conversion), channel performance for
  Performance Max and Demand Gen where available
  [unverified], bid strategy status [unverified].
- Limits: 10,000 campaigns per account, 100 Performance Max
  campaigns, 25 drafts [S15]; ads per group at most
  three enabled RSAs [S15].
- API: access levels and quotas in [APIs](frameworks/api-automation.md)
  [S21]; scripts run 30 minutes per execution
  [unverified].
- Pitfalls: auto-apply recommendations; changing conversion actions
  mid-flight; shared budgets with different strategies show as
  misconfigured [unverified].

## Google Merchant Center, Google tag, Tag Assistant

- Use: product feeds, tag firing, enhanced conversions set-up
  [unverified].
- Pitfalls: feed price not matching page; missing click ID in forms
  [S20].

## Meta Ads Manager and Events Manager

- Use: campaigns, ad sets, ads; events, data sources, diagnostics.
- Reports: breakdowns by placement, delivery status (learning, limited,
  creative fatigue) [S6][S3]; Event overview,
  coverage, deduplication, data freshness [unverified]; Test events
  [S8].
- Compare attribution settings to understand differences [S5].
- Audience limits: 500 custom audiences per account [unverified].
- API: the Marketing API and Conversions API; see
  [APIs](frameworks/api-automation.md).
- Pitfalls: edits that reset learning [S4]; too many ads
  [S3].

## LinkedIn Campaign Manager

- Use: B2B campaigns, lead forms, matched audiences, Insight Tag.
- Limits: audience at least 300 [S27]; contact lists 300
  matched [unverified]; budgets USD 10 daily and USD 100 lifetime
  [unverified].
- API: tiers and rate limits [unverified]; Conversions API
  limits [S28].
- Pitfalls: attribution windows differ from other platforms
  [unverified].

## TikTok Ads Manager and Snapchat Ads Manager

- TikTok: objectives, Smart+ campaigns, Spark Ads, pixel and Events
  API with event ID de-duplication [S30].
- Snapchat: Ads Manager and Marketing API; pixel and Conversions API
  [S31]; API rate limit about 20 requests a
  second per app [unverified].

## Display and programmatic

- Google Display Network and Display & Video 360: viewability,
  frequency caps and placements [unverified].

## Tag and pixel debuggers

- Tag Assistant for Google tags; Meta Test events and the diagnostics
  in Events Manager; browser developer tools network tab to confirm
  event IDs; each platform's own test mode [S8].
- Use a clean browser profile with consent accepted; test on a phone.

## Lift and test tools

- Google Conversion Lift, Brand Lift and Search Lift; Meta lift
  studies [S37].
- Geo test design [unverified].
