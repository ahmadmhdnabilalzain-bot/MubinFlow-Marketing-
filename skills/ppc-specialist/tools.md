# Tools the PPC specialist operates

Verified: 2026-12-06

Access comes from the client's Connect button and yes (the access
checklist lists what is covered); never an invite or shared login. Work from
exports. Each entry: use, reports,
limits, API, pitfalls.

## Google Ads and Google Ads Editor

- Use: build and edit Search, Performance Max, Shopping, Demand Gen,
  YouTube campaigns; bulk edits in Editor, then upload.
- Reports that matter: search terms, auction insights, change history,
  conversion lag (days to conversion), channel performance for
  Performance Max and Demand Gen where available
  [S28][S29], bid strategy status [S20].
- Limits: 10,000 campaigns per account, 100 Performance Max
  campaigns, 25 drafts [S24][S45]; ads per group at most
  three enabled RSAs [S24].
- API: access levels and quotas in [APIs](frameworks/api-automation.md)
  [S42][S43]; scripts run 30 minutes per execution
  [S44].
- Pitfalls: auto-apply recommendations; changing conversion actions
  mid-flight; shared budgets with different strategies show as
  misconfigured [S20].

## Build dry run and search-term waste report

- Use: write a Search campaign as a plan, check it against Google's
  ad limits, print every change it would make, and report spend with
  no result. It lives in the Google connector (`packages/connect-google`),
  beside the read-only Google Ads calls: `planWhy` checks a plan,
  `buildPlan` returns the dry run, `printDryRun` prints it and
  `wasteReport` reads search-term rows. No agent tool calls these four
  today: do the same checks by hand on an export.
- Read the result: a dry run is either "not ready" with a list of
  faults, or a numbered list of changes, campaign and ads paused,
  none sent. The waste report gives spend read, spend proposed away,
  its share, and each proposed negative with a reason: `no-conversion`,
  `irrelevant-intent` or `brand-leak`. A term that converted is never
  proposed. It needs the client's brand words (`brand`), the campaigns
  meant to hold brand searches (`brandCampaigns`) and the spend at
  which a term counts as waste (`minCost`).
- Limits: it checks shape, not truth or policy; it reads search terms
  the connector returned and cannot see why a term converted or not;
  a write needs a separately approved writer and the client's approval.
- Pitfall: a brand-leak proposal assumes a brand campaign exists.
  See [build](playbooks/build-from-plan.md) and
  [waste review](playbooks/search-term-waste-review.md).

## Google Merchant Center, Google tag, Tag Assistant

- Use: product feeds, tag firing, enhanced conversions set-up
  [S22][S33].
- Pitfalls: feed price not matching page; missing click ID in forms
  [S37].

## Meta Ads Manager and Events Manager

- Use: campaigns, ad sets, ads; events, data sources, diagnostics.
- Reports: breakdowns by placement, delivery status (learning, limited,
  creative fatigue) [S6][S3]; Event overview,
  coverage, deduplication, data freshness [S13]; Test events
  [S12].
- Compare attribution settings to understand differences [S5].
- Audience limits: 500 custom audiences per account [S10].
- API: the Marketing API and Conversions API; see
  [APIs](frameworks/api-automation.md).
- Pitfalls: edits that reset learning [S4]; too many ads
  [S3].

## LinkedIn Campaign Manager

- Use: B2B campaigns, lead forms, matched audiences, Insight Tag.
- Limits: audience at least 300 [S59]; contact lists 300
  matched [S63]; budgets USD 10 daily and USD 100 lifetime
  [S62].
- API: tiers and rate limits [S72][S73]; Conversions API
  limits [S70].
- Pitfalls: attribution windows differ from other platforms
  [S71].

## TikTok Ads Manager and Snapchat Ads Manager

- TikTok: objectives, Smart+ campaigns, Spark Ads, pixel and Events
  API with event ID de-duplication [S77][S78][S80].
- Snapchat: Ads Manager and Marketing API; pixel and Conversions API
  [S82][S84][S85]; API rate limit about 20 requests a
  second per app [S86].

## Display and programmatic

- Google Display Network and Display & Video 360: viewability,
  frequency caps and placements [S89][S87][S88].

## Tag and pixel debuggers

- Tag Assistant for Google tags; Meta Test events and the diagnostics
  in Events Manager; browser developer tools network tab to confirm
  event IDs; each platform's own test mode [S12].
- Use a clean browser profile with consent accepted; test on a phone.

## Lift and test tools

- Google Conversion Lift, Brand Lift and Search Lift; Meta lift
  studies [S104][S105][S106][S107].
- Geo test design [S108].

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a person does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: 120 looks a task at the client's pages and 30 at a rival's
  own website, a failed look counted; 45 seconds a look; up to four
  pictures. Only the client's own site, a link given at intake, and a
  rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at
  no rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.

## ad_build (the agency's own tool)

- Use: build a paid campaign of a signed `paid-media-plan` from its
  stored specification (it prints no dry run), made
  paused; or ask to switch one on.
- Settings: `plan`, `act` (`build` or `switch-on`), `spec` (the stored
  campaign specification, for a build) or `campaign` (for a switch-on)
  and `total`; `standingRelease` where one covers it.
- Limits: building paused is judged as the release rules say; a
  switch-on spends and is judged as spending, against the period's
  boosting budget and what is committed.
- Does not: start a campaign by itself, raise a total, or spend above
  the plan.
- Pitfall: a campaign built paused earns nothing until it is switched
  on; ask for the switch-on in its own call.

## spend_watch (the agency's own tool)

- Use: set the day rows of the campaigns you run against what was
  agreed and get the spend alarms. Call it at the start of each
  day for live paid clients, after any budget, cap or bid
  strategy change you make, and before you hand over a report that
  states spend.
- Inputs: `client` (the task's client only), `plans` (per campaign: id,
  currency, start and end date, and the total budget, daily cap and
  lifetime cap where set), `rows` (day rows read from the platforms),
  and `open` (the alarms still open, as `kind/subject`, so they are
  not raised twice). Pass the open list every time. Take the caps in
  `plans` from the released paid plan, not from memory.
- Reading the answer: `raised` counts new alarms. Each alarm is one of
  `spend-pace`, `spend-daily-cap`, `spend-lifetime-cap`,
  `spend-cost-rise` or `spend-no-conversions`, with the figures and
  thresholds shown. An alarm says a figure is off, not why. No alarm
  means no rule fired on the rows given, not that the account is well.
- After an alarm: check the platform for the likely reasons that you
  can see (a recent edit, learning, a tracking gap, a feed or policy
  issue) and name them as checks, not as causes. Safe stop is the
  guardrails' own case; any other pause, cap or budget change waits
  for the release the guardrails name, and goes in the change log.
- Tell the client: use the alarm's own client words and the figures;
  say who is looking and when the answer comes. Never state a cause
  the rows do not show, and never say spend was stopped unless you
  stopped it and the platform shows it.
- Does not: pause, cap or change anything.
- Pitfall: rows missing for a day or a campaign hide an alarm; list
  which campaigns and days were not read beside the result. Platform
  days in another time zone shift rows; state the account's.

## Google Ads settings read on the vendor pages, 2026-12-14

One place for these; other files link here. Read today from Google's
own help, policy and API pages (lines end with the source id).

- Callouts: text 25 characters (12 double-width); up to 10 show; at
  account, campaign or ad group level, and one callout at a finer level
  stops every higher level serving, so account callouts vanish from a
  group that has even one of its own [S18800]. Callout text may not
  repeat from other callouts, ad text or sitelink text in the same group,
  campaign or account, and carries no exclamation marks or attention
  symbols [S18801].
- Sitelinks: link text 25 characters; description lines are optional,
  35 characters each, and both lines or neither [S18803]. Two sitelinks
  with the same link text are refused even to different pages [S18802].
  Sitelink URLs should match the ad's domain [S18802].
- Auto-apply recommendations: account level only, off
  ([guardrails](frameworks/guardrails.md), rule 8). It never raises a budget,
  but it can add broad match keywords, turn on Search partners and Display
  expansion, and change bidding targets. "Add responsive search ads" left
  auto-apply on 26 January 2026. Read the History tab and Change history for
  what ran; a weekly email is available [S18804]. Audit step: untick every item.
- Search partners: a new Search campaign includes them by default;
  untick "Include Google search partners" under Networks to opt out.
  Partner clicks do not affect Quality Score, and Google says partner
  clicks may not be highly targeted [S18805]. Since the full placement
  report (Content suitability, site level) exists, read it before
  deciding; a site shows when it has 5 impressions or any click or
  conversion [S18806]. Starting point is in
  [account settings](library/l2/google-account-campaign-settings.md).
- Display Expansion on Search: the old setup spent unspent budget with
  a 50% allocation. From October 2026 each channel takes a priority tier
  (High or Low) and an optional daily budget cap; in February 2027 every
  Search campaign with Display Expansion moves to this model, and spend
  between Search, partners and Display may shift. To keep today's
  behaviour set Display to Low with a 50% cap [S18807]. Check the date
  of an audit against these two months.
- Ad rotation: Optimize or Do not optimize. Smart Bidding forces
  Optimize, and Google advises against Do not optimize for most
  advertisers [S18808]. A test that needs even rotation uses an
  experiment, not this setting.
- Pause and remove: pause is reversible and stops charges; remove is
  permanent. Resuming a campaign does not resume ad groups or keywords
  paused on their own, so a restart list names each level [S18809].
- Location and language ids: United Arab Emirates 2784, Arabic 1019,
  English 1000, checked in Google's tables (CSV of 2026-10-06) [S18810].
- Quality Score is a diagnostic from three components compared with
  advertisers on the same search over 90 days. It is not an auction
  input and not a KPI; do not set a target on it [S18811].
- Not read: Meta's own pause and schedule help pages (the page ids tried
  returned nothing); read the account when you rely on them
  [unverified].
