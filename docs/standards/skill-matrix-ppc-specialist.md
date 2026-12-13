# Skill matrix: the PPC specialist

Version 2, 2026-12-11 (round 58: a Taught in field per row).
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
same shape and the same meaning of `built` as `skill-matrix-web.md`
and `skill-matrix-logo.md`.

Re-marked in round 49 (2026-12-11, audit of every row against its proof; see
docs/assessment/audit-49/growth.md). The engine suite was run (129 files, 2,568
tests, all passing), then the package tests the rows name, and each pass line
was read against the test names. A clause that no test or run shows keeps a row
at partly built. A step that waited on a person has no machine replacement yet
(LEDGER 4er); where a row names one, it is a gap, not a pass. Rows PP14 to PP17
are new.

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, Gap. A row is `built` only if its proof could be run
today with the tool named and its pass line read from the output.
Knowledge in a pack alone is at most `partly built`. Each row names
its reference standard under Measured by: public work or a published
method, read for technique only. `built` says the check runs; it does
not say the owner has seen it work (4en). Today no row has had that
step, and no row claims compliance or certification.

Tools named: **the engine checks** (`packages/engine`), run as their test
  files; **the connectors** (`packages/connect-*`): Meta can build on fakes,
  Google is read-only; **automated readers**, a checking pass by a second model
  that did not write the work.

## Summary of state

Built: 3 rows. Partly built: 14. Not built: 0. Rows: 17.

## Rows

### PP01. Account structure and campaign build

- Mastery: builds a structure that lets the platform learn and the owner read
  it: few campaigns, clean naming, matching budgets.
- Proof task: build a fixture campaign in the Meta test connector and in a
  Google Ads Editor sheet; run the build checks.
- Measured by: the connector ads tests and the pre-launch checklist.
  Reference: Google Skillshop Search and Meta Blueprint published structure
  guidance, read critically.
- Pass line: the build reads back with every stated setting; 0 conflicting
  settings from the conflicts list; naming follows the convention on 100
  percent of items.
- Taught in: skills/ppc-specialist/frameworks/structure.md,
  skills/ppc-specialist/playbooks/build-from-plan.md,
  skills/ppc-specialist/templates/campaign-build.md,
  skills/ppc-specialist/checklists/pre-launch.md,
  skills/ppc-specialist/frameworks/meta-settings-that-conflict.md
- State: partly built
- Backed by: skills/ppc-specialist/frameworks/structure.md,
  skills/ppc-specialist/templates/campaign-build.md,
  skills/ppc-specialist/checklists/pre-launch.md,
  packages/connect-meta/tests/ads.test.ts,
  packages/connect-meta/src/ads-build.ts
- Gap: Meta build is tested on fakes (ads-build, objectives, 197 connector tests
  pass); Google Ads is read-only, so no Google build can be proved; TikTok,
  LinkedIn and Snapchat have ad reads and plans but no ad build.

### PP02. Google Search: keywords, match, negatives, copy

- Mastery: searches the customer actually types, matched tight, with negatives
  kept and ads that answer the query in Arabic and English.
- Proof task: write the keyword plan and responsive ads for a fixture client;
  run the search-term review on a fixture report.
- Measured by: the Arabic copy check and automated readers. Reference:
  Google Ads Help on match types and RSA, and the Optmyzr and Search Engine
  Land public case studies, technique only.
- Pass line: at least 90 percent of fixture waste terms are caught as
  negatives; 0 copy faults; every ad ties to its query theme.
- Taught in: skills/ppc-specialist/playbooks/google-search.md,
  skills/ppc-specialist/playbooks/search-term-waste-review.md,
  skills/ppc-specialist/frameworks/match-negatives.md,
  skills/ppc-specialist/frameworks/arabic-ad-copy.md,
  skills/ppc-specialist/frameworks/message-match.md,
  skills/ppc-specialist/playbooks/ai-max-and-search-automation.md
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/google-search.md,
  skills/ppc-specialist/frameworks/match-negatives.md,
  skills/ppc-specialist/frameworks/arabic-ad-copy.md,
  skills/ppc-specialist/frameworks/message-match.md,
  packages/engine/src/marketing/arabic-copy-check.ts
- Gap: The Google Ads read returns search terms and negatives (tested on fakes),
  but no tool reviews them for waste and no fixture report holds planted waste.
  Arabic copy is checked as text only.

### PP03. Performance Max, Shopping and Demand Gen

- Mastery: feeds and assets that let automation work, with the controls and
  exclusions that keep brand and waste in check.
- Proof task: review a fixture product feed and asset set; list the exclusions
  and the asset gaps.
- Measured by: the feed check in packages/engine and automated readers.
  Reference:
  Google Merchant Center feed specification as published.
- Pass line: every planted feed fault is found; 0 feed items would be
  disapproved on the stated rules; asset gaps are listed by group.
- Taught in: skills/ppc-specialist/playbooks/pmax-shopping.md,
  skills/ppc-specialist/playbooks/demand-gen-youtube.md,
  skills/ppc-specialist/frameworks/automation-controls.md,
  skills/ppc-specialist/frameworks/google-scaling-rules.md
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/pmax-shopping.md,
  skills/ppc-specialist/playbooks/demand-gen-youtube.md,
  packages/engine/src/marketing/feed-check.ts,
  packages/engine/tests/marketing/feed-check.test.ts,
  skills/ppc-specialist/frameworks/automation-controls.md
- Gap: The feed check is tested (20 tests: AED and SAR, availability, titles,
  images, duplicates). Asset quality, exclusions and brand safety have no tool.

### PP04. Meta campaigns and creative testing

- Mastery: broad audiences with varied creative, clean learning, and a test
  plan that finds a winner rather than noise.
- Proof task: plan a fixture Meta test with six creatives; run the plan
  through the test statistics and the build connector.
- Measured by: admath-test and the ads connector tests. Reference: Meta
  Blueprint and the Andromeda and Advantage+ published guidance, read
  critically.
- Pass line: every creative has its sample size stated; the build reads back;
  the plan names a stop rule and a winner rule before launch.
- Taught in: skills/ppc-specialist/playbooks/meta.md,
  skills/ppc-specialist/playbooks/meta-andromeda.md,
  skills/ppc-specialist/playbooks/meta-creative-formats.md,
  skills/ppc-specialist/playbooks/testing.md,
  skills/ppc-specialist/frameworks/meta-automation-controls.md
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/meta.md,
  skills/ppc-specialist/playbooks/meta-andromeda.md,
  skills/ppc-specialist/playbooks/testing.md,
  packages/engine/src/marketing/admath-test.ts,
  packages/connect-meta/tests/ads-objectives.test.ts
- Gap: The creative itself is not scored; no live ad account in a proof; the
  Andromeda guidance is text. Test arithmetic is built (PP06).

### PP05. Bidding, budget and break-even maths

- Mastery: knows the most a click, lead or sale can cost, sets targets from
  it, and sizes budgets to learn.
- Proof task: give fixture margin and close rate; compute break-even cost per
  lead and sale and a target; change an input.
- Measured by: admath-economics tests in packages/engine. Reference: Google
  Ads Help on target CPA and ROAS bidding; standard contribution-margin
  accounting.
- Pass line: every figure matches the hand calculation; the changed input
  moves only the dependent figures; 0 targets set below break-even without a
  flag.
- Taught in: skills/ppc-specialist/frameworks/break-even.md,
  skills/ppc-specialist/frameworks/bidding.md,
  skills/ppc-specialist/frameworks/media-maths.md,
  skills/ppc-specialist/frameworks/meta-bid-and-budget.md
- State: built
- Backed by: packages/engine/src/marketing/admath-economics.ts,
  packages/engine/tests/marketing/admath-economics.test.ts,
  skills/ppc-specialist/frameworks/break-even.md,
  skills/ppc-specialist/frameworks/bidding.md,
  skills/ppc-specialist/frameworks/media-maths.md
- Gap: Nine economics tests and 7 KPI tests read and pass. Learning-budget
  sizing is a rule in text; no real client numbers.

### PP06. Test sample arithmetic

- Mastery: sizes every test, calls only what the sample supports, and writes
  the interval with the answer.
- Proof task: size two fixture tests and read one clear and one noisy result.
- Measured by: admath-test tests in packages/engine. Reference: Kohavi, Tang
  and Xu, Trustworthy Online Controlled Experiments.
- Pass line: sample size matches the textbook formula within 1 percent; the
  noisy result is not called a win; every result carries its interval.
- Taught in: skills/ppc-specialist/frameworks/test-sample-arithmetic.md,
  skills/ppc-specialist/playbooks/testing.md
- State: built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts,
  skills/ppc-specialist/frameworks/test-sample-arithmetic.md
- Gap: Nineteen tests read and pass (examples A, B, C, a rise and a fall,
  intervals). Two groups, yes or no results only.

### PP07. Tags, tracking and campaign naming

- Mastery: every click and conversion is tagged once, named by rule and
  traceable from ad to sale.
- Proof task: build the UTM set for a fixture plan, then audit a fixture page
  where two tags fire twice and one is missing.
- Measured by: the UTM tests in packages/engine and the tracking-check
  playbook. Reference: Google Tag Manager and GA4 published event
  specification.
- Pass line: every UTM passes the name rules; both double fires and the
  missing tag are found by the audit.
- Taught in: skills/ppc-specialist/playbooks/tracking-check.md,
  skills/ppc-specialist/playbooks/trafficking-and-tag-qa.md,
  skills/ppc-specialist/frameworks/conversion-signals.md,
  skills/ppc-specialist/frameworks/google-lead-signals.md
- State: partly built
- Backed by: packages/engine/src/marketing/utm-build.ts,
  packages/engine/tests/marketing/utm-build.test.ts,
  packages/engine/tests/marketing/utm-names.test.ts,
  skills/ppc-specialist/playbooks/tracking-check.md,
  skills/ppc-specialist/playbooks/trafficking-and-tag-qa.md,
  packages/connect-google/src/gtm-read.ts
- Gap: UTMs are code (16 tests, names checked); the tag audit reads a container
  with no rule for a double or consent-blind tag; no fixture container.

### PP08. Spend watch and delivery alarms

- Mastery: sees overspend, underspend, runaway cost and a stopped campaign the
  same day.
- Proof task: run a fixture week with planted overspend, a zero-spend day and
  a cost spike through the watcher.
- Measured by: spend-watch tests in packages/engine. Reference: Google Ads and
  Meta published budget behaviour; Google SRE alerting method.
- Pass line: all 3 planted events raise an alarm on the stated day; 0 alarms
  on the clean days; each alarm names its figure.
- Taught in: skills/ppc-specialist/frameworks/delivery-pacing.md,
  skills/ppc-specialist/frameworks/pause-and-start.md,
  skills/ppc-specialist/frameworks/guardrails.md,
  skills/ppc-specialist/playbooks/optimisation.md,
  skills/ppc-specialist/playbooks/launch-72h.md
- State: partly built
- Backed by: packages/engine/src/marketing/spend-watch.ts,
  packages/engine/src/marketing/spend-watch-math.ts,
  packages/engine/tests/marketing/spend-watch.test.ts,
  skills/ppc-specialist/frameworks/delivery-pacing.md
- Gap: Fifteen tests read and pass (pace, caps, cost rise, no results,
  not-given). The pass line plants a zero-spend day and no check raises it: a
  stopped campaign is not alarmed. Real spend comes through fakes.

### PP09. Ad policy and claims screen

- Mastery: no ad goes to a platform with a claim, offer, word or audience rule
  it will fail, and a regulated sector goes the right route.
- Proof task: screen a fixture set of 30 ads with planted claim, offer, term
  and audience faults.
- Measured by: preflight tests in packages/engine. Reference: Google Ads, Meta
  and TikTok published advertising policies, as read; no claim of acceptance.
- Pass line: all planted faults are flagged with the rule; 0 clean ads
  flagged; each flag cites its policy page.
- Taught in: skills/ppc-specialist/frameworks/regulated-ads-routing.md,
  skills/ppc-specialist/playbooks/google-policy-and-verification-uae.md,
  skills/ppc-specialist/playbooks/disapproval.md,
  skills/ppc-specialist/frameworks/channel-rejections.md
- State: partly built
- Backed by: packages/engine/src/marketing/preflight.ts,
  packages/engine/src/marketing/preflight-claims.ts,
  packages/engine/tests/marketing/preflight.test.ts,
  skills/ppc-specialist/frameworks/regulated-ads-routing.md,
  skills/ppc-specialist/playbooks/disapproval.md
- Gap: Preflight tests read and pass (claims, offers, endorsements, consent,
  policy; each entry has a source). The pass line's 30-ad fixture is not on
  file; policy drifts, lists are as read on a date; appeals are text.

### PP10. Invalid traffic and fake leads

- Mastery: spots bots, click farms and fake forms early, claims the credit,
  and fixes the cause.
- Proof task: review a fixture lead and click export with planted bot patterns
  and write the response.
- Measured by: a planted-pattern fixture and automated readers. Reference: the
  IAB
  and MRC Invalid Traffic Detection and Filtration Guidelines, as method.
- Pass line: all planted patterns are named; the response follows the ladder
  in order; each claim carries its evidence.
- Taught in: skills/ppc-specialist/frameworks/invalid-traffic.md,
  skills/ppc-specialist/frameworks/fraud-response-ladder.md,
  skills/ppc-specialist/playbooks/spam-leads-fake-forms.md
- State: partly built
- Backed by: skills/ppc-specialist/frameworks/invalid-traffic.md,
  skills/ppc-specialist/frameworks/fraud-response-ladder.md,
  skills/ppc-specialist/playbooks/spam-leads-fake-forms.md
- Gap: No detector and no planted-pattern fixture. The lead rules in connect-crm
  refuse a lead with no basis, which is not fraud detection.

### PP11. Direct buys, insertion orders and programmatic

- Mastery: buys direct and programmatic with clear terms, make-goods, proof of
  delivery and a billing trail.
- Proof task: write the insertion order and trafficking sheet for a fixture
  direct buy and check delivery against it.
- Measured by: the IO checklist and automated readers. Reference: the IAB and
  4A's Standard Terms and Conditions for Internet Advertising, as method.
- Pass line: automated readers find 0 missing terms; delivery against the
  order is computed by hand and agrees with the sheet.
- Taught in: skills/ppc-specialist/frameworks/insertion-order.md,
  skills/ppc-specialist/checklists/io-and-traffic-sheet.md,
  skills/ppc-specialist/playbooks/direct-publisher-buys.md,
  skills/ppc-specialist/playbooks/programmatic.md,
  skills/ppc-specialist/frameworks/make-goods.md,
  skills/ppc-specialist/frameworks/discrepancies.md
- State: partly built
- Backed by: skills/ppc-specialist/frameworks/insertion-order.md,
  skills/ppc-specialist/checklists/io-and-traffic-sheet.md,
  skills/ppc-specialist/playbooks/direct-publisher-buys.md,
  skills/ppc-specialist/playbooks/programmatic.md,
  packages/delivery-profiles/tests/dooh.test.ts
- Gap: No tool reads delivery against an order; DOOH and audio spot specs are
  checked (delivery-profiles) but not proof of play.

### PP12. Account audit from outside

- Mastery: judges a prospect's paid media from public signals alone and says
  what would be found on the inside.
- Proof task: assess a fixture advertiser from the public ad libraries and its
  site; list findings with sources.
- Measured by: the outside-read tests and the assessment template. Reference:
  Meta Ad Library and Google Ads Transparency Centre, as read.
- Pass line: every finding cites a library row or page; 0 claims about the
  inside that the public read cannot support.
- Taught in: skills/ppc-specialist/playbooks/assess-from-outside.md,
  skills/ppc-specialist/templates/assessment-paid.md,
  skills/ppc-specialist/playbooks/audit.md,
  skills/ppc-specialist/frameworks/account-health-scorecard.md
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/assess-from-outside.md,
  skills/ppc-specialist/templates/assessment-paid.md,
  packages/connect-meta/tests/outside.test.ts,
  skills/ppc-specialist/examples/daleel-assessment-paid.md
- Gap: Tested on fakes (outside.test.ts); the quality of the findings is not
  scored; no live account.

### PP13. Craft compared blind with a leading agency

- Mastery: the plan, the structure and the reports match the work of a leading
  performance agency.
- Proof task: give the agent's plan and a leading-agency plan for
  one brief, unlabelled, to a blind comparison.
- Measured by: a blind comparison; no machine panel exists. Reference:
  published IPA and Effie effectiveness case summaries, technique only.
- Pass line: at least 2 of 3 comparison runs rate the agent's plan equal or
  better on at least 4 of 6 stated criteria.
- Taught in: skills/ppc-specialist/playbooks/craft-comparison.md
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/craft-comparison.md,
  skills/ppc-specialist/SKILL.md
- Gap: The method is taught (six criteria, unlabelled plans, three
  automated-reader runs). No trial has been run and no reference plan is
  stored; under 4er a human panel is dropped. Pack knowledge is deep; its
  use is unproven.

### PP14. Reading a Google Ads account

- Mastery: reads campaigns, ad groups, keywords, search terms and limits from
  the client's account and refuses anything it may not read.
- Proof task: read a fixture account through the Google Ads adapter, including a
  rejected path and a quota stop.
- Measured by: connect-google gads and read-only tests.
- Pass line: searches return terms, status and negatives; the adapter makes no
  write; a limit stops the call and says what was left out.
- Taught in: skills/ppc-specialist/tools.md,
  skills/ppc-specialist/playbooks/audit.md,
  skills/ppc-specialist/frameworks/api-automation.md
- State: partly built
- Backed by: packages/connect-google/src/gads-read.ts,
  packages/connect-google/src/gads-map.ts,
  packages/connect-google/tests/gads.test.ts,
  packages/connect-google/tests/read-only.test.ts
- Gap: Fakes only; no live account; no write path exists, so no Google build,
  budget change or negative can be applied.

### PP15. Ads on TikTok, LinkedIn and Snapchat

- Mastery: builds, reads and checks paid campaigns on the platforms where Gulf
  B2B and youth buyers are.
- Proof task: read and plan a fixture campaign on each platform and join its
  spend to the plan.
- Measured by: the three connectors' ads-read, plan and spend-join tests.
- Pass line: each read returns its days; each spend join ties to the plan; a
  missing figure is never 0; the key stays out of every message.
- Taught in: skills/ppc-specialist/playbooks/linkedin.md,
  skills/ppc-specialist/playbooks/tiktok-snapchat.md,
  skills/ppc-specialist/playbooks/creator-spark-partnership-ads.md,
  skills/ppc-specialist/tools.md
- State: partly built
- Backed by: packages/connect-tiktok/src/ads-read.ts,
  packages/connect-linkedin/src/ads-read.ts,
  packages/connect-snapchat/src/ads-read.ts,
  packages/connect-tiktok/tests/spend-join.test.ts
- Gap: Reads and joins on fakes; no ad build or change on any of the three; no
  live account.

### PP16. Arabic ad copy as rendered

- Mastery: writes Arabic ads that read right in the ad itself: shaping,
  direction, numerals, punctuation and character limits.
- Proof task: check fixture Arabic headlines and render one onto a page and read
  it back.
- Measured by: engine arabic-copy tests and packages/arabic-check.
- Pass line: 0 direction or numeral faults on the fixture set; the rendered page
  reads back within the stated match; a headline over the platform limit is
  named.
- Taught in: skills/ppc-specialist/frameworks/arabic-ad-copy.md,
  skills/ppc-specialist/uae.md
- State: partly built
- Backed by: packages/engine/src/marketing/arabic-copy-check.ts,
  packages/engine/tests/marketing/arabic-copy.test.ts,
  packages/arabic-check/src/readback.ts,
  packages/arabic-check/tests/readback.test.ts
- Gap: Text checks are tested; the render and OCR path is skipped when its tool
  is missing, and no ad frame from a platform preview is read.

### PP17. Asset specs per placement

- Mastery: makes every ad file to the placement's own spec so the platform does
  not recompress it.
- Proof task: measure a fixture file against a delivery profile and refuse one
  outside it.
- Measured by: packages/delivery-profiles tests (125).
- Pass line: a file outside the profile is refused with the figure named; an
  advisory is not a refusal; 0 files passed outside their row.
- Taught in: skills/ppc-specialist/playbooks/meta-creative-formats.md,
  skills/ppc-specialist/playbooks/tiktok-snapchat.md,
  skills/ppc-specialist/tools.md
- State: built
- Backed by: packages/delivery-profiles/src/check.ts,
  packages/delivery-profiles/src/measure.ts,
  packages/delivery-profiles/tests/check.test.ts,
  packages/delivery-profiles/tests/market-check.test.ts
- Gap: Profiles are as read on a date and drift; the proof uses generated files,
  not client files.
