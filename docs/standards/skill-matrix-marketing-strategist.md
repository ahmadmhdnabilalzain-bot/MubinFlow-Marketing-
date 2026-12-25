# Skill matrix: the marketing strategist

Version 2, 2026-12-11 (round 58 finishing pass). Owner directions:
`LEDGER.md` 4en (mastery, a measured proof per skill). Round 39, unit MX1.
The shape is that of `skill-matrix-web.md`: eight fields per row
("Taught in" added), and `built` means a proof
could be run today with the tool named and its pass line read from
the output. Knowledge in a pack alone is at most `partly built`.

Re-marked in round 49 (2026-12-11, audit of every row against its proof). The
engine suite was run (129 files, 2,568
tests, all passing) and each pass line was read against the test names. A row
that waits on a native reader has no machine replacement yet (LEDGER 4er)
and stays at most partly built; "read" below means checked by automated
readers. Rows MS12 to MS15 are new in round 49;
MS16 to MS21 and the "Taught in" field are new in round 58.

## How to read it

Tools named here:

- **Engine tests** (`packages/engine/tests/marketing/`): vitest, run
  with `pnpm --filter engine test -- <file>`. They check arithmetic
  and rules as code; they never prove that a strategy is good.
- **The eval sheets** (`evals/marketing-strategist/`): scored by a
  automated readers; no scored run is recorded.
- **Pack check**: `node tools/validate-pack.mjs skills/marketing-strategist`.

The agent counts as built only when every row has passed against the
work of a leading agency and the owner has seen the proof work (4en).
Today no row has had that last step.

Strategy is work inside an order, not sold alone. Naming, meetings, outdoor
adverts (4vi) and creator campaigns (4so) are not sold: advice only.

## Summary of state

Built: 4 rows. Partly built: 16. Not built: 1. Rows: 21.

## Rows

### MS01. Situation analysis and research

- Mastery: reads the market, the client and the rivals from sources,
  with each claim traced, and says what is not known.
- Proof task: build the research dossier for the daleel example from
  public pages and the client's files.
- Measured by: the dossier template checklist; a automated readers.
- Pass line: every claim has a source and a date; no figure is given
  that the sources do not carry; the reader re-finds each source.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/situation-analysis.md,
  skills/marketing-strategist/checklists/figures-not-given.md,
  skills/marketing-strategist/examples/dossier-daleel-home-care.md,
  packages/field-library/src/gather.ts,
  packages/field-library/tests/library.test.ts
- Taught in: skills/marketing-strategist/playbooks/situation-analysis.md,
  skills/marketing-strategist/playbooks/competitor-analysis.md,
  skills/marketing-strategist/playbooks/market-read-traffic.md,
  skills/marketing-strategist/frameworks/research-methods.md,
  skills/marketing-strategist/templates/research-dossier.md,
  skills/marketing-strategist/tools.md, skills/marketing-strategist/uae.md
- Gap: packages/field-library grades and scores rivals and builds a field study,
  and the web tools read pages, but no re-find trial exists and no scored run is
  recorded.
- Reference: Sharp, How Brands Grow (category facts); Kotler situation
  analysis. Technique only.

### MS02. Audience and segmentation

- Mastery: segments by need and behaviour, not by age alone, with a
  size for each and an honest note on how it was found.
- Proof task: segment the daleel audience and size each segment.
- Measured by: engine market-sizing figures tests; automated readers.
- Pass line: every point holds: each segment has a size with its sources; sizes
  do not sum above the market; the reader finds each segment reachable.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/audience-segmentation.md,
  skills/marketing-strategist/frameworks/market-sizing.md,
  skills/marketing-strategist/examples/audience-survey-daleel-home-care.md
- Taught in: skills/marketing-strategist/playbooks/audience-segmentation.md,
  skills/marketing-strategist/frameworks/stp-and-entry-points.md,
  skills/marketing-strategist/frameworks/jobs-to-be-done.md,
  skills/marketing-strategist/frameworks/audience-knowledge.md,
  skills/marketing-strategist/frameworks/market-sizing.md
- Gap: No sizing code exists, and the tool named above (engine market-sizing
  tests) does not exist: figures.test.ts covers client figures, not markets.
  Knowledge only; no reader trial.

### MS03. Positioning and messaging

- Mastery: one position a rival cannot copy, with a message that a
  buyer repeats back, tested against alternatives.
- Proof task: write positions and messages for the rimal example and
  test with five readers on a recall question.
- Measured by: reader recall trial; taste lint for banned phrases.
- Pass line: four of five readers state the position unprompted; no
  banned phrase in the taste lint.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/positioning-messaging.md,
  skills/marketing-strategist/frameworks/motivation-and-message.md,
  packages/engine/tests/marketing/taste-lint.test.ts,
  packages/reader-panel/src/panel.ts, packages/reader-panel/tests/panel.test.ts
- Taught in: skills/marketing-strategist/playbooks/positioning-messaging.md,
  skills/marketing-strategist/playbooks/naming.md,
  skills/marketing-strategist/frameworks/motivation-and-message.md,
  skills/marketing-strategist/frameworks/behavioural-science.md,
  skills/marketing-strategist/playbooks/win-plan.md
- Gap: Lint is proven (21 tests). The recall trial needs blind automated
  readers:
  packages/reader-panel runs on recorded answers only; no live readers until the
  key under 4eg.
- Reference: Ries and Trout positioning; Dunford, Obviously Awesome.

### MS04. Objectives and the KPI tree

- Mastery: a goal broken into driver figures that add up, targets that
  can be met, and a stated break-even.
- Proof task: build the KPI tree for rimal with a budget, a cost per
  click and a conversion rate; feed one inconsistent target.
- Measured by: engine kpi-tree tests.
- Pass line: all named tests pass, and: a consistent tree adds up; a stated
  figure that does not follow is named; targets below break-even are marked; a
  missing rate stops the tree and says where.
- State: built
- Backed by: packages/engine/src/marketing/kpi-tree.ts,
  packages/engine/tests/marketing/kpi-tree.test.ts,
  skills/marketing-strategist/playbooks/objectives-kpi-tree.md,
  skills/marketing-strategist/frameworks/kpi-targets.md
- Taught in: skills/marketing-strategist/playbooks/objectives-kpi-tree.md,
  skills/marketing-strategist/frameworks/kpi-targets.md,
  skills/marketing-strategist/frameworks/growth-models.md
- Gap: Seven tests read and pass; arithmetic only: whether a target is sensible
  is judgement and untested.

### MS05. Budget and forecast

- Mastery: turns a budget into a range of results, low, mid and high,
  from costs per result, and refuses a budget too small to reach one.
- Proof task: forecast the rimal budget both through cost per result
  and through clicks and rates.
- Measured by: engine admath forecast tests.
- Pass line: all named tests pass, and: low at or under mid at or under high;
  refuses a range out of order, a nought cost and a rate above one.
- State: built
- Backed by: packages/engine/src/marketing/admath-forecast.ts,
  packages/engine/tests/marketing/admath-forecast.test.ts,
  skills/marketing-strategist/playbooks/budget-forecast.md,
  skills/marketing-strategist/frameworks/one-forecast-and-reserve.md
- Taught in: skills/marketing-strategist/playbooks/budget-forecast.md,
  skills/marketing-strategist/frameworks/one-forecast-and-reserve.md,
  skills/marketing-strategist/frameworks/media-buying-brief.md
- Gap: Seven tests read and pass; the range is the widest spread of the rates
  given, not a probability, and no real history is read in.

### MS06. Channel and media planning

- Mastery: picks channels and splits money by job, reach against
  conversion, with the rule behind each split.
- Proof task: plan the media mix for daleel at two budgets.
- Measured by: engine plan-sizing tests; automated readers.
- Pass line: every kind in the mix fits the budget or is left out and
  said so; the reader agrees each split follows the stated rule.
- State: partly built
- Backed by: packages/engine/src/marketing/plan-size.ts,
  packages/engine/tests/marketing/plan-sizing.test.ts,
  skills/marketing-strategist/frameworks/media-planning.md,
  skills/marketing-strategist/frameworks/organic-and-paid.md
- Taught in: skills/marketing-strategist/playbooks/journey-channel-plan.md,
  skills/marketing-strategist/frameworks/media-planning.md,
  skills/marketing-strategist/frameworks/organic-and-paid.md,
  skills/marketing-strategist/frameworks/placements-beyond-feeds.md,
  skills/marketing-strategist/frameworks/emerging-channels.md,
  skills/marketing-strategist/frameworks/brand-and-activation.md
- Gap: Sizing is proven (22 tests across plan-size and plan-sizing). The split
  logic against Binet and Field has no scored run and no reader.
- Reference: Binet and Field, The Long and the Short of It (60/40).

### MS07. Content pillars and campaigns

- Mastery: pillars that serve the position, with a campaign idea and
  a calendar tied to Gulf dates.
- Proof task: write pillars for tharwa and a campaign calendar over
  Ramadan and Eid.
- Measured by: engine Gulf calendar tests; automated readers.
- Pass line: every date matches the calendar test; each pillar traces
  to the position; the reader finds the campaign idea clear.
- State: partly built
- Backed by: packages/engine/src/marketing/gulf-calendar-ramadan.ts,
  packages/engine/tests/marketing/gulf-calendar-ramadan.test.ts,
  skills/marketing-strategist/playbooks/content-pillars-campaigns.md,
  skills/marketing-strategist/examples/pillars-tharwa-advisory.md
- Taught in:
  skills/marketing-strategist/playbooks/content-pillars-campaigns.md,
  skills/marketing-strategist/frameworks/content-planning.md,
  skills/marketing-strategist/frameworks/seasonality-planning.md,
  skills/marketing-strategist/frameworks/sequencing-and-refresh.md,
  skills/marketing-strategist/frameworks/content-inventory-and-authorship.md,
  skills/marketing-strategist/templates/content-pillars.md
- Gap: Dates are proven (13 Ramadan tests and 19 calendar tests). The campaign
  idea has no reader trial; the pillar-to-position trace is by reading.

### MS08. Competitor watch

- Mastery: a standing read of rivals' moves with what each means for
  the client, not a list of facts.
- Proof task: run the competitor watch for daleel twice a week apart
  and list what changed.
- Measured by: watch template checklist; automated readers.
- Pass line: every point holds: each change has a source and a date; the reader
  finds each implication follows; nothing is carried over unchanged.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/competitor-watch.md,
  skills/marketing-strategist/examples/competitor-watch-daleel.md,
  skills/marketing-strategist/templates/competitor-watch.md,
  packages/contract/tests/marketing-art-competitor-watch.test.ts,
  packages/connect-meta/src/ad-library.ts
- Taught in: skills/marketing-strategist/playbooks/competitor-watch.md,
  skills/marketing-strategist/templates/competitor-watch.md,
  skills/marketing-strategist/examples/competitor-watch-daleel.md
- Gap: The competitor-watch record has a test and the Meta ad library read is
  tested on fakes, but no code compares two visits and lists what changed; no
  scored reader.

### MS09. Strategy document and roadmap

- Mastery: a strategy a client approves and a team runs: choice, reason,
  what is not done, ninety days, and the first measure.
- Proof task: write the strategy and ninety-day roadmap for sahaab.
- Measured by: review checks; evals rubric.
- Pass line: review checks pass; the strategy names what it rejects;
  rubric level 3; a team lead starts without a question.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/strategy-document.md,
  skills/marketing-strategist/frameworks/named-rejections.md,
  skills/marketing-strategist/checklists/review-checks.md,
  skills/marketing-strategist/examples/strategy-sahaab-clinic.md
- Taught in: skills/marketing-strategist/playbooks/strategy-document.md,
  skills/marketing-strategist/playbooks/team-briefing.md,
  skills/marketing-strategist/playbooks/roadmap-90d.md,
  skills/marketing-strategist/frameworks/strategy-kernel.md,
  skills/marketing-strategist/frameworks/named-rejections.md,
  skills/marketing-strategist/templates/marketing-strategy.md,
  skills/marketing-strategist/templates/roadmap-90d.md
- Gap: No scored run and no signed real strategy to compare. The major-strategy
  rule is code (major.ts) but the quality of a strategy is not tested.
- Reference: Rumelt, Good Strategy Bad Strategy (the kernel).

### MS10. Effectiveness case

- Mastery: shows what a plan should return and how it will be proved,
  with the control or the baseline that would show it.
- Proof task: write the rimal effectiveness case with a test design.
- Measured by: a automated readers with the IPA case format.
- Pass line: a stated measure, baseline and test; reader finds no
  claim the design cannot prove.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/effectiveness-case.md,
  skills/marketing-strategist/frameworks/test-and-learn.md,
  skills/marketing-strategist/examples/effectiveness-case-rimal-roastery.md
- Taught in: skills/marketing-strategist/playbooks/effectiveness-case.md,
  skills/marketing-strategist/frameworks/test-and-learn.md,
  skills/marketing-strategist/frameworks/creative-testing.md
- Gap: no reader; no live test run.
- Reference: IPA Effectiveness Awards case format.

### MS11. Arabic and Gulf audience insight

- Mastery: reads UAE audiences as they are: language by channel,
  family and season, trust and the role of the majlis and word of mouth.
- Proof task: write the audience note for an Arabic-speaking family
  buyer, checked by automated readers.
- Measured by: automated readers on the note; no tool.
- Pass line: the reader accepts each insight as true to the market
  and finds no imported assumption.
- State: not built
- Backed by: skills/marketing-strategist/playbooks/gulf-audience-research.md,
  skills/marketing-strategist/frameworks/gulf-audience-research.md
- Taught in: skills/marketing-strategist/playbooks/gulf-audience-research.md,
  skills/marketing-strategist/frameworks/gulf-audience-research.md,
  skills/marketing-strategist/uae.md,
  skills/marketing-strategist/examples/audience-survey-daleel-home-care.md
- Gap: A native strategist reader is not allowed under 4er. A machine
  Gulf reader exists in reader-panel on recorded answers only; no scored note.

### MS12. Phase 1 study: brand, rivals, own figures and targets

- Mastery: studies the brand, the real rivals of the same kind and grade and the
  client's own figures, then sets targets from them before any content is made
  (LEDGER 4bd).
- Proof task: run the field study for a fixture cafe: five rivals of one kind
  and grade, what all do, what none does; then project a profile-visit target
  from the client's own figures.
- Measured by: field-library tests and the engine targets tests (pnpm --filter
  engine test -- targets).
- Pass line: each rival score shows its review count and is pulled to the mean
  when few; no study is made from fewer than 3 rivals read; an input with no
  source says no basis yet and writes no number; all named tests pass.
- State: partly built
- Backed by: packages/field-library/src/gather.ts,
  packages/field-library/tests/library.test.ts,
  packages/engine/src/marketing/targets-project.ts,
  packages/engine/tests/marketing/targets.test.ts,
  skills/marketing-strategist/playbooks/situation-analysis.md
- Taught in: skills/marketing-strategist/playbooks/situation-analysis.md,
  skills/marketing-strategist/playbooks/competitor-analysis.md,
  skills/marketing-strategist/playbooks/market-read-traffic.md,
  skills/marketing-strategist/playbooks/objectives-kpi-tree.md
- Gap: Runs on fixtures and recorded maps. No live read of rivals or of the
  client's figures through their access, and rival strength is a review score,
  not reach or spend; the owner has seen no live proof of this (4bd).

### MS13. The client's own figures against the target

- Mastery: reads the client's daily figures against the chosen target path and
  says ahead, on the path or behind, with the reason, never counting a missing
  day as nought.
- Proof task: draw the 91-day path from a baseline, read a fixture month with
  missing days and a week under the low line, and state the standing.
- Measured by: engine figures tests (pnpm --filter engine test -- figures).
- Pass line: the path is 91 daily lines; a day not read is left out of the rate
  and shown as not read; a week under the low line is found; 3 days not read in
  a row are seen; all named tests pass.
- State: built
- Backed by: packages/engine/src/marketing/figures-path.ts,
  packages/engine/src/marketing/figures-read.ts,
  packages/engine/tests/marketing/figures.test.ts
- Taught in: skills/marketing-strategist/playbooks/review-refresh.md,
  skills/marketing-strategist/frameworks/kpi-targets.md,
  skills/marketing-strategist/frameworks/funnel-conversion-diagnosis.md
- Gap: Fixture days only: no daily read through a client's live platform access
  has run, so the owner's profile visits per dirham view is not shown on real
  data.

### MS14. Visibility in AI answers

- Mastery: measures where the brand and its rivals appear in AI answers, in
  Arabic and English, and calls a trend only from enough runs.
- Proof task: run a fixed prompt set through a recorded caller for two products
  and three runs, then read rates by language and the trend.
- Measured by: engine ai-answer tests (pnpm --filter engine test -- ai-answer).
- Pass line: a failed run is recorded as failed and never as absent; each
  language is reported apart with counts; no trend is called from 1 run or a
  thin one; a look-alike domain is not counted as the client's own; all named
  tests pass.
- State: built
- Backed by: packages/engine/src/marketing/ai-answer-run.ts,
  packages/engine/src/marketing/ai-answer-read.ts,
  packages/engine/tests/marketing/ai-answer.test.ts, skills/ai-search/SKILL.md
- Taught in: skills/marketing-strategist/frameworks/media-planning.md,
  ../ai-search/SKILL.md (shared pack),
  skills/marketing-strategist/frameworks/emerging-channels.md
- Gap: Recorded callers only: no live answer-engine call runs without keys
  (4eg). The prompt set is the pack's, not read from the client's buyers.

### MS15. The UAE market plan

- Mastery: plans one offer for the UAE with its own week, language,
  licence and creator rules, each with a source.
- Proof task: write the market note for one offer in the UAE and run
  the plan dates through the calendar check.
- Measured by: engine gulf-calendar-check tests; a machine reader on the note.
- Pass line: the plan is checked against the UAE week and days; every rule
  named cites a source in the uae-market or compliance sources file; 0 claims
  of licence clearance.
- State: partly built
- Backed by: packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/tests/marketing/gulf-calendar-check.test.ts,
  skills/uae-market/SKILL.md, skills/compliance/permit-chain-check.md
- Taught in: skills/marketing-strategist/uae.md,
  skills/marketing-strategist/playbooks/annual-plan-360.md,
  ../uae-market/SKILL.md (shared pack),
  skills/marketing-strategist/frameworks/seasonality-planning.md
- Gap: Dates are code; licence, creator-licence and language rules are text with
  no checker. A request for another country is declined and passed to the
  account manager.

### MS16. Creators and partnerships

- Mastery: plans a creator programme with fit, fee, rights and a stated way to
  measure it.
- Proof task: write the rimal creator programme with a shortlist rule and a
  test.
- Measured by: the eval sheets and review checks, scored by automated readers.
- Pass line: every fee and rate is labelled measured, benchmarked or assumed;
  no creator is contacted.
- State: partly built
- Backed by: skills/marketing-strategist/checklists/review-checks.md
- Taught in: skills/marketing-strategist/frameworks/creator-programme.md,
  skills/marketing-strategist/examples/creator-programme-rimal-roastery.md,
  skills/marketing-strategist/frameworks/thought-leadership-and-partners.md
- Gap: Knowledge and one worked example; no scored run and no live creator data.

### MS17. Offline, events and earned media

- Mastery: judges boards, radio, press and sponsorships by reach, cost and a
  break-even.
- Proof task: write the daleel offline plan with a break-even for one
  sponsorship.
- Measured by: the eval sheets and review checks, scored by automated readers.
- Pass line: each placement shows its cost basis and permit step; no lift is
  claimed without a test.
- State: partly built
- Backed by: skills/marketing-strategist/checklists/review-checks.md
- Taught in: skills/marketing-strategist/frameworks/offline-and-earned-media.md,
  skills/marketing-strategist/frameworks/events-and-sponsorship.md,
  skills/marketing-strategist/examples/offline-plan-daleel-home-care.md
- Gap: Permit lead times and audience measures are unverified (see
  verification note).

### MS18. Lifecycle, funnel leaks and redesign choices

- Mastery: finds where the funnel leaks, plans repeat and CRM, and says when a
  redesign is not the fix.
- Proof task: diagnose a fixture funnel and name the first fix.
- Measured by: the eval sheets and review checks, scored by automated readers.
- Pass line: every leak is named with its figure; no redesign is proposed
  without a stated reason.
- State: partly built
- Backed by: skills/marketing-strategist/checklists/review-checks.md
- Taught in: skills/marketing-strategist/frameworks/lifecycle-strategy.md,
  skills/marketing-strategist/frameworks/funnel-conversion-diagnosis.md,
  skills/marketing-strategist/frameworks/redesign-or-not.md
- Gap: No code reads a real funnel; fixture arithmetic only.

### MS19. Offer, price, product concept and naming

- Mastery: tests an offer, price move, concept or name from customer language
  before launch.
- Proof task: test a new bundle and a name for the rimal example.
- Measured by: the eval sheets and review checks, scored by automated readers.
- Pass line: every choice cites customer language and a test; live pricing has
  a stated floor.
- State: partly built
- Backed by: skills/marketing-strategist/checklists/review-checks.md
- Taught in: skills/marketing-strategist/frameworks/offer-pricing.md,
  skills/marketing-strategist/frameworks/offer-timing-and-live-pricing.md,
  skills/marketing-strategist/frameworks/concept-generation-and-validation.md,
  skills/marketing-strategist/playbooks/product-concept.md,
  skills/marketing-strategist/playbooks/naming.md
- Gap: No customer data is read; no scored run.

### MS20. B2B, hiring and written craft

- Mastery: adapts strategy to buying groups, employer brand and hard written
  objections; no meeting or call with the client.
- Proof task: write the tharwa B2B plan with a buying-group map.
- Measured by: the eval sheets and review checks, scored by automated readers.
- Pass line: roles in the buying group are named; no figure appears that the
  brief did not give.
- State: partly built
- Backed by: skills/marketing-strategist/checklists/review-checks.md
- Taught in: skills/marketing-strategist/frameworks/b2b-differences.md,
  skills/marketing-strategist/frameworks/recruitment-and-employer.md,
  skills/marketing-strategist/frameworks/meeting-craft.md,
  skills/marketing-strategist/playbooks/coaching-note.md
- Gap: Knowledge only; no scored run.

### MS21. Working method: angle log, AI use and review

- Mastery: keeps a log of lost angles, uses a model on data with limits, and
  passes the review checks.
- Proof task: run a fixture strategy through the angle log and the pre-handoff
  list.
- Measured by: the eval sheets and review checks, scored by automated readers.
- Pass line: no lost angle is repeated unmarked; each model claim is sampled;
  checklists pass.
- State: partly built
- Backed by: skills/marketing-strategist/checklists/review-checks.md
- Taught in: skills/marketing-strategist/frameworks/angle-log.md,
  skills/marketing-strategist/frameworks/ai-in-strategy-work.md,
  skills/marketing-strategist/checklists/pre-handoff.md,
  skills/marketing-strategist/checklists/figures-not-given.md,
  skills/marketing-strategist/checklists/review-recommendation.md,
  skills/marketing-strategist/playbooks/review-refresh.md
- Gap: Rules are text; only the figures rule has a checker.
