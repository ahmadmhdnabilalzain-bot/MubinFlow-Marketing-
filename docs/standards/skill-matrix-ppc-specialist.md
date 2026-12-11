# Skill matrix: the PPC specialist

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
same shape and the same meaning of `built` as `skill-matrix-web.md`
and `skill-matrix-logo.md`.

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
  Google is read-only; **a second reader**, a person who did not write the
  work.

## Summary of state

Built: 4 rows. Partly built: 8. Not built: 1. Rows: 13.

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
- State: partly built
- Backed by: skills/ppc-specialist/frameworks/structure.md,
  skills/ppc-specialist/templates/campaign-build.md,
  skills/ppc-specialist/checklists/pre-launch.md,
  packages/connect-meta/tests/ads.test.ts,
  packages/connect-meta/src/ads-build.ts
- Gap: Meta build is tested on fakes; the Google side is read-only, so no
  Google build can be proved.

### PP02. Google Search: keywords, match, negatives, copy

- Mastery: searches the customer actually types, matched tight, with negatives
  kept and ads that answer the query in Arabic and English.
- Proof task: write the keyword plan and responsive ads for a fixture client;
  run the search-term review on a fixture report.
- Measured by: the Arabic copy check and a senior search reviewer. Reference:
  Google Ads Help on match types and RSA, and the Optmyzr and Search Engine
  Land public case studies, technique only.
- Pass line: at least 90 percent of fixture waste terms are caught as
  negatives; 0 copy faults; every ad ties to its query theme.
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/google-search.md,
  skills/ppc-specialist/frameworks/match-negatives.md,
  skills/ppc-specialist/frameworks/arabic-ad-copy.md,
  skills/ppc-specialist/frameworks/message-match.md,
  packages/engine/src/marketing/arabic-copy-check.ts
- Gap: no search-term review tool; no fixture report with planted waste.

### PP03. Performance Max, Shopping and Demand Gen

- Mastery: feeds and assets that let automation work, with the controls and
  exclusions that keep brand and waste in check.
- Proof task: review a fixture product feed and asset set; list the exclusions
  and the asset gaps.
- Measured by: the feed check in packages/engine and a reviewer. Reference:
  Google Merchant Center feed specification as published.
- Pass line: every planted feed fault is found; 0 feed items would be
  disapproved on the stated rules; asset gaps are listed by group.
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/pmax-shopping.md,
  skills/ppc-specialist/playbooks/demand-gen-youtube.md,
  packages/engine/src/marketing/feed-check.ts,
  packages/engine/tests/marketing/feed-check.test.ts,
  skills/ppc-specialist/frameworks/automation-controls.md
- Gap: the feed check is tested; asset quality and exclusions have no tool.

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
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/meta.md,
  skills/ppc-specialist/playbooks/meta-andromeda.md,
  skills/ppc-specialist/playbooks/testing.md,
  packages/engine/src/marketing/admath-test.ts,
  packages/connect-meta/tests/ads-objectives.test.ts
- Gap: the creative itself is not scored; no live ad account in a proof.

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
- State: built
- Backed by: packages/engine/src/marketing/admath-economics.ts,
  packages/engine/tests/marketing/admath-economics.test.ts,
  skills/ppc-specialist/frameworks/break-even.md,
  skills/ppc-specialist/frameworks/bidding.md,
  skills/ppc-specialist/frameworks/media-maths.md
- Gap: no real client numbers; learning-budget sizing is a rule in text.

### PP06. Test sample arithmetic

- Mastery: sizes every test, calls only what the sample supports, and writes
  the interval with the answer.
- Proof task: size two fixture tests and read one clear and one noisy result.
- Measured by: admath-test tests in packages/engine. Reference: Kohavi, Tang
  and Xu, Trustworthy Online Controlled Experiments.
- Pass line: sample size matches the textbook formula within 1 percent; the
  noisy result is not called a win; every result carries its interval.
- State: built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts,
  skills/ppc-specialist/frameworks/test-sample-arithmetic.md
- Gap: two groups, yes or no results only.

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
- State: partly built
- Backed by: packages/engine/src/marketing/utm-build.ts,
  packages/engine/tests/marketing/utm-build.test.ts,
  packages/engine/tests/marketing/utm-names.test.ts,
  skills/ppc-specialist/playbooks/tracking-check.md,
  skills/ppc-specialist/playbooks/trafficking-and-tag-qa.md,
  packages/connect-google/src/gtm-read.ts
- Gap: UTMs are code and tested; the tag audit is a read of a container, with
  no run against a page.

### PP08. Spend watch and delivery alarms

- Mastery: sees overspend, underspend, runaway cost and a stopped campaign the
  same day.
- Proof task: run a fixture week with planted overspend, a zero-spend day and
  a cost spike through the watcher.
- Measured by: spend-watch tests in packages/engine. Reference: Google Ads and
  Meta published budget behaviour; Google SRE alerting method.
- Pass line: all 3 planted events raise an alarm on the stated day; 0 alarms
  on the clean days; each alarm names its figure.
- State: built
- Backed by: packages/engine/src/marketing/spend-watch.ts,
  packages/engine/src/marketing/spend-watch-math.ts,
  packages/engine/tests/marketing/spend-watch.test.ts,
  skills/ppc-specialist/frameworks/delivery-pacing.md
- Gap: real spend arrives through connectors tested on fakes only.

### PP09. Ad policy and claims screen

- Mastery: no ad goes to a platform with a claim, offer, word or audience rule
  it will fail, and a regulated sector goes the right route.
- Proof task: screen a fixture set of 30 ads with planted claim, offer, term
  and audience faults.
- Measured by: preflight tests in packages/engine. Reference: Google Ads, Meta
  and TikTok published advertising policies, as read; no claim of acceptance.
- Pass line: all planted faults are flagged with the rule; 0 clean ads
  flagged; each flag cites its policy page.
- State: built
- Backed by: packages/engine/src/marketing/preflight.ts,
  packages/engine/src/marketing/preflight-claims.ts,
  packages/engine/tests/marketing/preflight.test.ts,
  skills/ppc-specialist/frameworks/regulated-ads-routing.md,
  skills/ppc-specialist/playbooks/disapproval.md
- Gap: policy drifts; the lists are as read on a date; appeals and
  verification are text only.

### PP10. Invalid traffic and fake leads

- Mastery: spots bots, click farms and fake forms early, claims the credit,
  and fixes the cause.
- Proof task: review a fixture lead and click export with planted bot patterns
  and write the response.
- Measured by: a planted-pattern fixture and a reviewer. Reference: the IAB
  and MRC Invalid Traffic Detection and Filtration Guidelines, as method.
- Pass line: all planted patterns are named; the response follows the ladder
  in order; each claim carries its evidence.
- State: partly built
- Backed by: skills/ppc-specialist/frameworks/invalid-traffic.md,
  skills/ppc-specialist/frameworks/fraud-response-ladder.md,
  skills/ppc-specialist/playbooks/spam-leads-fake-forms.md
- Gap: no detector and no planted-pattern fixture.

### PP11. Direct buys, insertion orders and programmatic

- Mastery: buys direct and programmatic with clear terms, make-goods, proof of
  delivery and a billing trail.
- Proof task: write the insertion order and trafficking sheet for a fixture
  direct buy and check delivery against it.
- Measured by: the IO checklist and a second reader. Reference: the IAB and
  4A's Standard Terms and Conditions for Internet Advertising, as method.
- Pass line: the second reader finds 0 missing terms; delivery against the
  order is computed by hand and agrees with the sheet.
- State: partly built
- Backed by: skills/ppc-specialist/frameworks/insertion-order.md,
  skills/ppc-specialist/checklists/io-and-traffic-sheet.md,
  skills/ppc-specialist/playbooks/direct-publisher-buys.md,
  skills/ppc-specialist/playbooks/programmatic.md
- Gap: no tool reads delivery against an order; no trial with a reader.

### PP12. Account audit from outside

- Mastery: judges a prospect's paid media from public signals alone and says
  what would be found on the inside.
- Proof task: assess a fixture advertiser from the public ad libraries and its
  site; list findings with sources.
- Measured by: the outside-read tests and the assessment template. Reference:
  Meta Ad Library and Google Ads Transparency Centre, as read.
- Pass line: every finding cites a library row or page; 0 claims about the
  inside that the public read cannot support.
- State: partly built
- Backed by: skills/ppc-specialist/playbooks/assess-from-outside.md,
  skills/ppc-specialist/templates/assessment-paid.md,
  packages/connect-meta/tests/outside.test.ts,
  skills/ppc-specialist/examples/daleel-assessment-paid.md
- Gap: tested on fakes; quality of the findings is not scored.

### PP13. Craft compared blind with a leading agency

- Mastery: the plan, the structure and the reports match the work of a leading
  performance agency.
- Proof task: give three senior media buyers the agent's plan and a
  leading-agency plan for one brief, unlabelled.
- Measured by: a blind comparison by three buyers. Reference: published IPA
  and Effie effectiveness case summaries, technique only.
- Pass line: at least 2 of 3 buyers rate the agent's plan equal or better on
  at least 4 of 6 stated criteria.
- State: not built
- Backed by: skills/ppc-specialist/SKILL.md
- Gap: no buyers, no reference plan, no trial. Pack knowledge is deep; its
  craft is unmeasured.
