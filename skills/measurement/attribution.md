# Attribution

Verified: 2026-12-06; TikTok and Snapchat read 2026-12-14.
Windows and models change often; re-check the cited page before
quoting a setting.

Use when platform numbers disagree with analytics or with the client's
records, when choosing a model or window, or when asked "which channel
works". Whether a channel causes sales is a different question: see
[incrementality](incrementality.md).

## Map

- Lines 24-37: what attribution claims and does not.
- Lines 38-52: which model to use.
- Lines 53-79: which window applies, by platform.
- Lines 80-97: why platform and analytics differ.
- Lines 98-109: how to trend the gap each month.
- Lines 110-134: a worked month.
- Lines 135-148: how to choose a model and window.
- Lines 149-164: what no model can tell you.
- Lines 165-172: how did you hear about us.
- Lines 173-182: what usually goes wrong.

## What attribution is, and is not

The agency tool for data-driven credit is `packages/attribution`
(`attribute`: Markov removal effect and Shapley value beside first, last, linear
and time decay). Which method to use and how to read it:
[choosing a method](choosing-a-method.md) and
[reading results](reading-method-results.md).

Attribution assigns credit for a conversion to touchpoints using a rule
(a model) over a time limit (a window). It describes recorded paths. It
does not prove that an ad caused the sale. Every platform attributes
with its own rule and its own data, and each claims the conversions its
rule allows, so claimed totals normally exceed real totals.

## Models

- **Last click**: all credit to the last click. Simple, undercounts
  upper funnel.
- **Data-driven**: credit assigned by a model trained on the account's
  paths; the default in Google Ads and in GA4 event-scoped reports [S62]
  [S70]. Opaque: you cannot audit the weights.
- GA4 now offers data-driven, paid and organic last click, and Google
  paid channels last click; first click, linear, time decay and
  position-based were removed in November 2023 [S62]. In Google Ads the
  older rule-based models are no longer supported either [S70].
- GA4's user-scoped and session-scoped traffic-source dimensions use
  paid and organic last click and ignore the model setting [S63]. A
  report with a "first user source" dimension is not model-driven.

## Windows

- **GA4 key event lookback**: 30 days by default for acquisition events
  (option 7), 90 days by default for other key events (options 30 or
  60); the engaged-view window is separate: default 3 days, any whole
  1 to 30 since 11 August 2026 [S37004]; settings and table in
  [GA4 attribution settings](ga4-attribution-settings.md).
- **Google Ads**: click-through default 30 days (up to 90); engaged-view
  default 3 days (range 1 to 30); view-through default 1 day (range 1 to
  30) [S68]. An engaged view means a viewer watched a skippable in-stream
  ad for 10 seconds (or the full ad if shorter) without clicking, then
  converted [S69]. Read 2026-12-14 [S16513]: for Search, Shopping and
  Display the click window can be any 1 to 90 days and the view window
  1 to 30 days, set per conversion action.
- **Meta**: the reporting API lists 1-day, 7-day and 28-day click windows,
  a 1-day view window and a 1-day engaged-view window; 7-day and 28-day
  view windows stopped being returned from 12 January 2026 [S4][S5]. Ads
  Manager's own settings, read 2026-12-14 [S14327]: the ad set picks
  a model, standard or incremental (a custom model can be shared from
  an outside tool); standard offers click-through 1 or 7 days,
  view-through 1 day and engage-through 1 day. Results of ad sets
  on different models cannot be compared in the overview table.
- **TikTok**: for web ad groups the ad group's attribution settings,
  read 2026-12-14 [S16501], offer click-through 1, 7, 14 or 28 days
  and view-through off, 1 or 7 days, plus an event count (every or
  once); they cannot be changed once the ad group is published. For
  app campaigns on the Self-Attributing Network the page [S16500]
  offers click-through 1 or 7, engaged view-through 1 or 7 and
  view-through off or 1 day, and says the setting does not change
  partner reporting. Engaged view needs 6 seconds watched [S13][S16502];
  each conversion is credited to one touch only (click, view or
  engaged view) [S16502]. The older line "view-through off or 1 day"
  [S12] is the app-campaign list, not the web list.
- **LinkedIn**: click and view windows each 1, 7, 30 or 90 days; the
  recommended default is 90-day click and 90-day view [S19].
- **Snapchat**: the Business Help Centre, read 2026-12-14 [S16503],
  gives two kinds: click-through and view-through. It recommends and
  defaults to 28-day click and 1-day view (28/1). From November 2024
  Snap sends 5-second video views to measurement partners as clicks,
  so click share rises and view share falls in partner reports; from
  February 2025 Ads Manager splits click, view and engaged view
  [S16503]. Ads Manager reports by impression time by default on the
  28/1 window [S16504].

A longer window claims more. A platform with a 90-day view window and a
platform with a 1-day click window cannot be compared on conversions.

## Why platform and analytics disagree

1. **Different rules**: each platform credits itself whenever its own ad
   was touched inside its window; analytics credits one source.
2. **Different windows**: see above.
3. **View-through credit**: platforms count people who saw but did not
   click; analytics usually cannot see it.
4. **Different identity**: platforms recognise logged-in users across
   devices; analytics cookies split devices and browsers.
5. **Different event counts**: counting method (every vs one) and
   duplicates [S67].
6. **Consent and blockers**: analytics tags can be blocked; modelled
   conversions are added by some platforms [S78][S79].
7. **Timing**: a platform reports a conversion on the click date or the
   conversion date depending on the column [S90].
8. **Time zone and currency**: a one-hour or one-day shift moves
   conversions between periods.

## The three-number method

For every channel each month, record:
1. Platform-claimed conversions (name the window).
2. Analytics conversions credited to the channel.
3. Business-record conversions (orders, CRM wins) whose captured
   source or click id matches the channel.

Then compute the ratios (1 / 3) and (2 / 3) and trend them. The level is
not a problem; a sudden change in the ratio is (tracking or setting
change). Use the business record as the anchor for totals.

### Worked example (Rimal Roastery, fictional month)

Orders in Shopify: 1,310. Meta claims 640 purchases (windows assumed
for the example: 7-day click, 1-day view); Google Ads claims 520
(30-day click, data-driven attribution); TikTok claims 95; email
(the client's mail tool) claims 310; GA4 credits 1,090 purchases across
channels.
- Sum of platform claims = 640 + 520 + 95 + 310 = 1,565 against 1,310
  real orders: over-claim of 255, or 19.5 percent.
  The claim ratio is 1,565 / 1,310 = 1.19: inside the normal band of
  1.0 to 1.3 in the tolerance list of the data-quality checklist.
- GA4 total 1,090 / 1,310 = 83.2 percent: 16.8 percent of orders are
  not visible in analytics (consent, blockers, cash on delivery
  confirmation flows).
- So no platform's claim can be added to another's. For budget
  decisions use blended efficiency (total revenue / total spend) and
  incrementality tests, and use platform numbers for relative
  movements within one platform.

When the standard move is wrong: do not cut a channel because analytics
last-click credits it with little. Upper-funnel video and social look
weak on last click and strong on holdout tests. Do not raise a channel's
budget because its platform claims a high ROAS either; run a holdout
(see [incrementality](incrementality.md)).

## Choosing a model and window

- Set analytics to the data-driven or last-click default and leave it;
  changing the model changes history only for event-scoped reports
  [S63]. Record the setting in the measurement plan with the date.
- Set ad windows to match the real buying cycle. Use the time between first
  contact and sale from the client's own data: for Daleel (emergency
  jobs) 1 to 7 days; for Tharwa (30 to 60 day cycle) the 90-day LinkedIn
  window is fitting [judgment].
- Keep windows constant for a campaign's life; a change breaks
  comparison.
- For lead businesses, compare channels on cost per qualified lead from
  the CRM source field, not on platform leads.

## Limits of all of them

- Cross-device and cross-browser paths are partly invisible.
- Offline and word of mouth are not tracked: Sahaab's phone and WhatsApp
  bookings are only attributed with call tracking, a "how did you hear
  about us" field or imported click ids.
- Walled gardens report their own touches only.
- Meta incremental attribution and the calibration multiplier are in
  ppc-specialist frameworks/meta-automation-controls.md.
- iOS installs use AdAttributionKit and SKAdNetwork postbacks: see
  the ads pack's app ads files.
- Data-driven models need volume and cannot be inspected [S70].
- Modelled conversions are estimates [S78].
- Last-touch and ads-platform reports reward the channel that closes,
  not the one that created demand.

## Self-reported attribution

Add a required "How did you hear about us?" field on lead forms and ask
it on calls. It captures word of mouth, podcasts and posters that no pixel
sees. Treat it as directional: people name the last or most memorable
touch. Compare it with tracked sources; when the two disagree strongly,
investigate rather than choose one [judgment].

## Failure modes

- Claiming a result from one platform's attributed conversions in a
  client report. Use "platform-attributed" and give the window.
- Switching the model or window in the middle of a month and reporting a
  trend.
- Double counting by adding Meta and Google conversions.
- Comparing a 7-day-click platform with a 30-day-click platform.
- Brand search harvesting: Google Ads brand terms claim conversions
  that organic would have won; report brand and non-brand separately.

## Choosing a window and a model

- Meta names no default window. Judging decisions on a 7-day click is our
  house choice: choose and record the window for each ad set [judgment].
- Retail with short decisions: Meta 7-day click, 1-day view as a
  second column; Google 30-day click; GA4 30 days.
- Clinic, property, car: Google 90-day click, GA4 90 days, Meta 7-day
  click as a floor; judge by CRM stage, not by platform conversions.
- Brand awareness: view-through is the claim; do not add it to a
  total with click conversions.
- Comparing two Meta ad sets: same model and same settings, or use
  Meta's compare-attribution view [S14327].
- Comparing platforms with each other: never on the conversion
  count; use a lift test or a common source of truth.

## Traps

- Switching an ad set from standard to incremental and reading the
  fall as a worse campaign: the counting changed [S14327].
- Adding platform conversions: each credits itself, so the sum
  exceeds orders.
- Comparing TikTok 7-day click with Snapchat 28-day click: Snap's
  default window is four times longer [S16503][S16501].
- Reading a 7-day view window from a pre-2026 report: no longer
  returned from 12 January 2026 [S4][S5].
