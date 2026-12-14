# Craft map: performance-lead

Unit M1. Scope: the senior who owns paid, organic and conversion
results across channels for a UAE client: allocation, measurement,
forecasting, platform strategy, review of specialists' work, and the
story told to a board.

## How this map was built

Topics come from the profession's own sources, not from the pack:

- Google Skillshop (Google Ads Search, Display, Video, Shopping, App,
Measurement) and Meta Blueprint certification syllabi as topic lists.
- Microsoft Advertising, LinkedIn Marketing, TikTok and Snap
certification outlines; Amazon Ads and Noon seller training.
- Binet and Field, The Long and the Short of It; Sharp, How Brands
Grow; Fader and Hardie on customer value; Kohavi, Trustworthy
Online Controlled Experiments; Chandler-Pepelnjak on attribution.
- Open measurement documentation: Meta Robyn, Google Meridian and
CausalImpact, GeoLift guides.
- Senior head-of-performance and growth-director job descriptions
(budget ownership, forecasting, vendor and platform management).
- ANA programmatic and media transparency reports; IAB and MRC
viewability and invalid-traffic standards.

`~` is `skills/performance-lead/`. HELD: dedicated file at working
depth. THIN: present but missing the stated part. MISSING: no text.
Judged by file names, sizes and text search of the loaded packs.

Topics: 73. Held: 73. Thin: 0. Missing: 0.

## 1 Allocation and economics

### Money
- HELD: Budget allocation across channels (~playbooks/budget-allocation.md,
  ~frameworks/allocation-and-pacing.md)
- HELD: Marginal returns and diminishing returns
  (~frameworks/marginal-returns.md)
- HELD: Unit economics, LTV and payback (~frameworks/unit-economics.md,
  ~frameworks/ltv-and-payback.md)
- HELD: Forecasting in ranges (~frameworks/forecasting-ranges.md)
- HELD: Seasonality and auction pressure (~frameworks/seasonality-auction.md,
  ~playbooks/peak-season-plan.md)
- HELD: Peak-day command and pacing (~playbooks/peak-day-command.md,
  ~frameworks/guaranteed-buy-pacing.md)
- HELD: Cost per sale for a launch funnel
  (~playbooks/launch-funnel-cost-per-sale.md)
- HELD: Small-account rules (~playbooks/small-account.md)
- HELD: New-brand split and tests (~frameworks/new-brand-split-and-tests.md)
- HELD: Scale decision (~playbooks/scale-decision.md)
- HELD: Profit-based bidding and margin-aware targets
  (~frameworks/unit-economics.md). Lacks: margin feeds into bid targets per
  product or service
  Filled by L1: `library/l1/bidding.md`.
- HELD: Currency, VAT and invoicing effects on media cost (~uae.md,
  uae-media-buying/rates-and-budgets.md). Lacks: multi-currency billing,
  platform invoices and VAT on ad spend
  Filled by L1: `library/l1/billing.md`.
- HELD: Platform billing, credit lines and prepayment management ( ). Lacks:
  monthly invoicing, payment thresholds, suspended-account risk
  Filled by L1: `library/l1/billing.md`.

## 2 Measurement and causality

- HELD: Incrementality and holdouts (~frameworks/incrementality-and-holdouts.md)
- HELD: When to call a lift test (~frameworks/when-to-call-a-lift-test.md)
- HELD: Geo tests and power (~frameworks/geo-test-power.md)
- HELD: Blended versus platform numbers (~frameworks/blended-vs-platform.md,
  ~playbooks/measurement-governance.md)
- HELD: Lead-to-revenue reconciliation
  (~playbooks/lead-to-revenue-reconciliation.md)
- HELD: Lead quality loop and ranking (~playbooks/lead-quality-loop.md,
  ~playbooks/qualified-lead-ranking.md)
- HELD: KPIs and guardrails (~playbooks/kpis-and-guardrails.md,
  measurement/kpi-cost-revenue-retention.md)
- HELD: Marketing mix modelling in practice
  (~playbooks/measurement-governance.md, ~frameworks/marginal-returns.md).
  Lacks: data prep, priors, calibration with lift tests, tool setup (Robyn,
  Meridian)
  Filled by M14: `library/m14/mmm-in-practice.md`
- HELD: Attribution models and conversion windows (measurement/attribution.md).
  Lacks: platform-by-platform attribution rules and view-through handling
  Filled by G1: `library/g1/attribution-windows-consent.md`.
- HELD: Conversion tracking: tags, CAPI, enhanced conversions
  (measurement/tracking-stack.md, measurement/server-side-and-dedup.md). Lacks:
  per-platform setup steps and debugging by event
  Filled by G1: `library/g1/conversion-setup-by-platform.md`.
- HELD: Offline conversions and CRM import (~playbooks/lead-quality-loop.md,
  measurement/offline-events-to-ga4.md). Lacks: Google and Meta offline-upload
  settings in detail
  Filled by G1: `library/g1/conversion-setup-by-platform.md`.
- HELD: Privacy limits: consent mode, ATT, modelled conversions
  (measurement/consent-and-privacy.md). Lacks: what each platform models and
  reports less
  Filled by G1: `library/g1/attribution-windows-consent.md`.
- HELD: Experiment design at scale (A/B, switchback, sequential tests) ( ).
  Lacks: Kohavi-level method: power, peeking, novelty, guardrails
  Filled by M14: `library/m14/experiments-at-scale.md`
- HELD: Statistics for marketers (measurement/test-statistics.md,
  measurement/intervals.md). Lacks: Bayesian reading, multiple tests, sequential
  rules
  Filled by M14: `library/m14/experiments-at-scale.md`
- HELD: Data pipelines for reporting (warehouse, SQL)
  (measurement/first-party-data-stack.md). Lacks: BigQuery query patterns for ad
  data
  Filled by G1: `library/g1/bigquery-ad-data.md`.
- HELD: Anomaly detection and automated alerts ( ). Lacks: statistical alert
  rules and runbooks beyond `spend_watch`
  Filled by G1: `library/g1/alert-rules.md`.

## 3 Platform strategy

### Search and shopping
- HELD: Google Ads campaign types and when each fits
  (platform-specs/ads/google-ads.md). Lacks: Search, Shopping, Display, Demand
  Gen, App, Performance Max mechanics
  Filled by L1: `library/l1/google-ads-mechanics.md`.
- HELD: Bidding strategies and their data needs
  (~frameworks/automation-governance.md). Lacks: Smart Bidding signals, learning
  periods, target settings, portfolio use
  Filled by L1: `library/l1/bidding.md`.
- HELD: Performance Max and AI-led campaigns
  (~frameworks/automation-governance.md,
  ~playbooks/accept-or-constrain-automation.md). Lacks: asset groups, search
  themes, brand exclusions, channel reporting
  Filled by L1: `library/l1/pmax.md`.
- HELD: Search structure, match types, negatives, RSA
  (~checklists/review-paid.md). Lacks: account architecture and query management
  Filled by L1: `library/l1/google-ads-mechanics.md`.
- HELD: Shopping and product feeds (ecommerce/product-feeds.md). Lacks: feed
  optimisation for performance bidding
  Filled by L1: `library/l1/google-ads-mechanics.md`.
- HELD: Microsoft Advertising and Apple Search Ads strategy ( ). Lacks:
  platform-specific levers beyond specs
  Filled by L1: `library/l1/short-video-and-b2b-platforms.md`.

### Social and video
- HELD: Meta campaign structure and Advantage+ (platform-specs/ads/meta-ads.md,
  ~frameworks/automation-governance.md). Lacks: ad-set structure, learning
  phase, creative diversification; Meta pack unit pending
  Filled by L1: `library/l1/meta-structure.md`.
- HELD: TikTok, Snapchat and LinkedIn strategy
  (platform-specs/ads/tiktok-snap-ads.md, platform-specs/ads/linkedin-ads.md).
  Lacks: objectives, audiences and bidding per platform
  Filled by L1: `library/l1/short-video-and-b2b-platforms.md`.
- HELD: YouTube and connected TV for performance
  (platform-specs/ads/youtube-ctv.md, uae-media-buying/connected-tv.md). Lacks:
  reach and frequency planning, brand-lift reading
  Filled by M14: `library/m14/video-ctv-audio.md`
- HELD: Creative as the main lever (~frameworks/creative-lever.md)
- HELD: Creative testing programmes at volume (~frameworks/testing-roadmap.md,
  marketing-strategist/frameworks/creative-testing.md). Lacks:
  concept-to-iteration pipeline and fatigue rules
  Filled by M14: `library/m14/creative-testing-at-volume.md`

### Other
- HELD: Marketplace and retail media (ecommerce/marketplace-advertising.md,
  ecommerce/retail-media-measurement.md)
- HELD: App marketing: store, paid and retention
  (app-marketing/launch-and-audit-playbook.md)
- HELD: Out-of-home and UAE media buying (uae-media-buying/buying-procedure.md,
  out-of-home/SKILL.md)
- HELD: Programmatic display and DSP buying (DV360, Trade Desk)
  (platform-specs/ads/display-banners.md). Lacks: supply paths, deal types,
  private marketplaces, fees, UAE inventory
  Filled by L1: `library/l1/programmatic.md`.
- HELD: Brand safety, viewability and invalid traffic (~tools.md). Lacks: MRC
  and IAB standards, vendor verification, exclusion lists
  Filled by L1: `library/l1/verification.md`.
- HELD: Audio, DOOH and broadcast (platform-specs/ads/audio-ads.md,
  uae-media-buying/audio-radio.md)
  Filled by M14: `library/m14/video-ctv-audio.md`
- HELD: Paid in AI answers and search (ai-search/paid-in-answers.md)
- HELD: Paid and organic overlap (~playbooks/paid-organic-overlap-read.md)
- HELD: SEO and paid programme (~playbooks/seo-paid-programme.md)
- HELD: Demand creation versus capture (~frameworks/demand-creation-capture.md)
- HELD: Channel roles (~frameworks/channel-roles.md)

## 4 Governance, vendors and control

- HELD: Automation governance (~frameworks/automation-governance.md)
- HELD: Risk controls and rejected practices (~frameworks/risk-controls.md,
  ~frameworks/rejected-practices.md)
- HELD: Platform rep advice and negotiation brief
  (~frameworks/platform-rep-advice.md, ~playbooks/platform-negotiation-brief.md)
- HELD: Agency and vendor contract checks
  (~checklists/agency-vendor-contract.md)
- HELD: Launch readiness gate (~playbooks/launch-readiness-gate.md,
  ~checklists/launch-readiness.md)
- HELD: Plan sign-off and strategy review (~playbooks/plan-signoff.md,
  ~playbooks/strategy-review.md)
- HELD: Review of specialists' work (~playbooks/specialist-review-notes.md,
  ~playbooks/planted-flaw-read.md)
- HELD: Ad-account structure, access and security
  (~checklists/challenge-platform-structure.md). Lacks: manager-account,
  business-manager roles, 2FA, recovery
  Filled by L1: `library/l1/billing.md`.
- HELD: Ad-policy rejections, appeals and account suspension
  (compliance/platform-ad-policies-*.md). Lacks: an appeal playbook by platform
  with evidence
  Filled by L1: `library/l1/account-recovery.md`.
- HELD: Regulated advertisers on platforms (health, finance, alcohol)
  (compliance/restricted-categories.md). Lacks: platform certification routes in
  the UAE
  Filled by M14: `library/m14/regulated-advertisers.md`

## 5 Reading, reporting and leading

- HELD: Weekly review and underperformance diagnosis
  (~playbooks/weekly-review.md, ~playbooks/underperformance-diagnosis.md)
- HELD: Board and CMO reporting; performance story
  (~playbooks/board-and-cmo-reporting.md, ~playbooks/performance-story.md)
- HELD: Testing roadmap (~frameworks/testing-roadmap.md)
- HELD: Funnel and CRO partnership
  (marketing-strategist/frameworks/funnel-conversion-diagnosis.md). Lacks:
  test-prioritisation scoring (ICE, PIE) and handoff to the CRO
  Filled by M14: `library/m14/funnel-cro-handoff.md`
- HELD: Dashboard design and data visualisation (~tools.md). Lacks: chart
  choice, dashboard layouts, Looker Studio build steps
  Filled by M14: `library/m14/dashboards.md`
- HELD: Hiring and developing specialists ( ). Lacks: role scorecards,
  interview tasks, training plan
  Filled by M14: `library/m14/team-and-commercial.md`
- HELD: Agency-side commercial model for performance work ( ). Lacks: fee
  types, performance-fee terms, conflicts
  Filled by M14: `library/m14/team-and-commercial.md`
- HELD: Competitive and auction intelligence (~tools.md). Lacks: auction
  insights reading, rival ad monitoring
  Filled by M14: `library/m14/auction-and-competitive-intelligence.md`

## Choosing the approach

Does the pack teach how to pick between options for a given brief
(fit, misfit, why not the alternatives)? Rule: `LEDGER.md` 4gx,
techniques are never defaults.

- HELD: Choosing a measurement method (~frameworks/when-to-call-a-lift-test.md,
  measurement/choosing-a-method.md)
- HELD: Choosing automation or manual control per account
  (~playbooks/accept-or-constrain-automation.md). Lacks: per-platform fit and
  misfit with why-not records
  Filled by M14: `library/m14/choosing-automation.md`
- HELD: Choosing channel roles and rejecting poor practices
  (~frameworks/channel-roles.md, ~frameworks/rejected-practices.md)
- HELD: Choosing campaign type and bidding for a brief
  (~frameworks/automation-governance.md). Lacks: a decision table by goal, data
  volume and sector
  Filled by L1: `library/l1/bidding.md`.

## Tools a top performance lead uses

- Google Ads, Google Analytics 4, Search Console: free to run. Pack:
`~tools.md` and `platform-specs` give limits, not vendor depth.
- Meta Ads Manager and Business Suite: free to run. Pack: a Meta
mastery unit is named in `LEDGER.md` (4gt); not yet reached.
- Looker Studio and BigQuery (free tier): usable. Pack: none for
query patterns.
- Open-source MMM (Robyn, Meridian) and CausalImpact: free. Pack:
names only, no setup depth.
- Python or R notebooks for uplift and power: usable. Pack:
`~frameworks/geo-test-power.md` gives method; no code.
- Third-party platforms (Supermetrics, Funnel, Adjust, AppsFlyer,
Semrush, DoubleVerify, IAS): paid, need the owner. Pack: none.
- Programmatic DSPs (DV360, The Trade Desk): paid media access needs
the owner. Pack: none.
- Spend-watch alert script (agency's own, `~tools.md`): taught.

## Ranked gaps and units of work

- PL-1 Platform mechanics mastery (rank 1, 14 topics): Google Ads
campaign types, bidding, Performance Max, search structure,
shopping feeds; Meta structure and Advantage+; TikTok, Snap and
LinkedIn; Microsoft and Apple; YouTube and CTV. Adds
`frameworks/google-ads-mechanics.md`, `frameworks/bidding.md`,
`frameworks/pmax.md`, `frameworks/meta-structure.md`,
`frameworks/short-video-and-b2b-platforms.md`.
- PL-2 Tracking and data (rank 2, 10 topics): CAPI and enhanced
conversions, offline upload, attribution windows by platform,
consent modelling, warehouse queries, anomaly alerts, dashboards.
Adds `frameworks/conversion-setup-by-platform.md`,
`frameworks/bigquery-ad-data.md`, `playbooks/alert-rules.md`.
- PL-3 Causal methods in practice (rank 3, 7 topics): MMM set-up,
experiments at scale, Bayesian reading, test prioritisation.
Adds `frameworks/mmm-in-practice.md`, `frameworks/experiments.md`.
- PL-4 Programmatic and verification (rank 4, 5 topics): DSP buying,
supply paths, brand safety, viewability, invalid traffic. Adds
`frameworks/programmatic.md`, `frameworks/verification.md`.
- PL-5 Account safety and billing (rank 5, 6 topics): account roles,
appeals, billing and credit lines, certification routes. Adds
`playbooks/account-recovery.md`, `frameworks/billing.md`.

## Held in full

Allocation, marginal returns, unit economics, lift tests, geo power,
automation governance, review of specialists and board reporting need
no unit.

