# Tools the strategist operates

Verified: 2026-12-06. Where a tool's own page shows no date it is tagged
n.d. in `sources.md`. API notes say what a program can do; confirm in
the vendor's current documentation before building on them.

Re-read today: 2026-12-14 [S15700]-[S15703][S15709].

## Intake sizing

- **`intake_read`, part `sizing`**: returns, as data, how many pieces
  of which kind the client's stated budget and days hold (`asked`,
  `perWeek`, `perMonth`, with reasons, and `askedPieces`), or
  `available: false` with the reason. Read it before planning pieces.
  Plan no more pieces or days than it gives; when it is not available,
  say so in the document and ask through the Account Manager.

## Search demand

- **Google Keyword Planner**: keyword ideas, estimated monthly searches,
  average cost to show, and forecasts of clicks, impressions or
  conversions from spend. Needs an account with billing set up; very
  low-volume or sensitive terms are not shown or forecast [S1].
  Forecasts use bid, budget, seasonality and quality history and show
  rounded search volumes [S2]. Use: head-term volumes, cost estimates for
  the forecast. Pitfall: treat as ranges; low-spend accounts may see
  banded volumes (reported by secondary sources only) [unverified].
  API: Google Ads API exposes keyword planning to programs
  [unverified]; ask the Performance Lead for access.
- **Google Trends**: normalised 0 to 100 index of search share from a
  sample; low-volume terms can show zero [S3]. Use: seasonality shape,
  brand versus rival comparison. Pitfall: index values from different
  queries cannot be compared; compare terms in one query.
- **Search Console**: the client's own search clicks and impressions;
  data in the GA4 report reaches back 16 months, so export monthly
  [S13].
- **Google Business Profile insights**: calls, directions, website
  clicks and bookings, for verified profiles; bookings only if managed
  through a booking provider [S11].

## Competitor and ad libraries

- **Meta Ad Library**: shows active ads across Meta technologies. For
  non-political ads it shows creative, Page and start date only; no spend,
  impressions or targeting [S4]. Use the country selector; the page does not
  name the UAE, so what the UAE shows is an inference to check on the day [S4].
  Pitfall: absence of ads is not proof a rival does not advertise.
  Re-read 2026-12-14 [S19610]: includes active paid-partnership
  branded content; age-restricted ads are hidden when logged out.
- **Google Ads Transparency Center**: advertisers and their ads on
  Google surfaces, filterable by date and location; use alongside
  the Meta library [S5].
- **TikTok Creative Center, Top Ads**: TikTok's own gallery of high-performing
  auction ads with filters for region, objective, language and format
  [S6]. Use for ideas, not proof; its selection criteria were not
  visible [unverified].
- **Website and traffic estimators** (vendor tools): traffic and
  keyword estimates for rivals. X-tier; treat as direction only.

## Social listening and surveys

- **Listening tools** (vendor platforms): volume, sentiment, topics.
  Weak on Arabic dialect and on private channels; hand-read a sample.
  Treat tool sentiment as untested until it passes the 200-post UAE
  test in the [social-listening](../social-listening/SKILL.md) pack; see
  social-listening sentiment-test-design.md.
- **Survey tools** (form and panel tools), advice only: the client runs
  any survey; we field none. Fit for n of 200 or more and closed
  questions; note panel skew in the UAE market
  ([research methods](frameworks/research-methods.md)).
- **Review exports**: Business Profile and marketplaces; read by
  hand; coding in a spreadsheet.

## Platform volume rules the forecast must respect

- Learning-phase volumes and bidding behaviour: the ppc-specialist pack
  (bidding file) is the home.
- Audience-size, budget and format limits: the platform-specs pack.
- Size forecasts so each channel can produce enough conversions to
  learn; mark channels that cannot as tests.

## Measurement beyond platform reports

- **Conversion Lift** (Google): compares exposed and control groups to
  measure incremental conversions; a geography variant supports offline
  data; not available to every account [S12]. Meta offers a similar
  product; its minimums are in [incrementality and budget
  cuts](frameworks/incrementality-and-budget-cuts.md) [S18304].
  Lift study design and its limits sit in the measurement pack
  ([incrementality](../measurement/incrementality.md); how to read a
  result: [reading test data](../measurement/reading-test-data.md)).
- **Reach metrics** (reach, frequency, impressions, share of voice):
  definitions and the platforms' differences are in the measurement
  pack ([reach and engagement KPIs](
  ../measurement/kpi-reach-engagement.md)); use them as the plan's
  reach lines and say which definition each platform uses.
- **Media mix modelling**: Google Meridian and Meta Robyn are open
  tools; both need about two years of weekly data (three for national
  Meridian models) [S39][S40]. Not suited to most accounts here.

## Spreadsheets for the forecast

- One workbook: inputs sheet (rates with source and grade), funnel
  sheet (stage by scenario), budget sheet (monthly pacing with the
  seasonality index), payback sheet, and a log of changes.
- Colour or tag inputs; no hard-coded numbers in formulas; lock
  formulas; export to the artifact as tables.
- Version by date; keep the last signed-off version.

## Choosing

- Sizing a search-led market: Keyword Planner ranges by emirate and
  language [S13532][S13533]; check shape with Trends, which gives a
  relative index and shows 0 for small terms [S15700].
- Naming real paid rivals: Auction insights for accounts that run ads;
  nothing is shown under 10 per cent impression share [S15701].
- Checking how the client appears in organic: Search Console impressions
  and position, by query and canonical URL [S15709].
- Pricing the search part of a forecast: Keyword Planner bid ranges and
  the account's own impression share and Quality Score as diagnostics
  [S15702][S15703].
- Reading rival ads: the ad libraries on the day, with the date and filter
  recorded; how to set them is our judgement [judgment].

## More traps

- Quoting a tool's volume as buyers.
- Mixing Trends and Keyword Planner numbers in one chart.

## Pitfalls

- Platform-reported conversions exceed real results; reconcile weekly
  with booking or order records.
- Editing budgets and audiences too often resets learning.
- Using one tool's estimate as fact: cross-check two sources.
