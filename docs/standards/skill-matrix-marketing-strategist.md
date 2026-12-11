# Skill matrix: the marketing strategist

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). Round 39, unit MX1. The shape is that of
`skill-matrix-web.md`: seven fields per row, and `built` means a proof
could be run today with the tool named and its pass line read from
the output. Knowledge in a pack alone is at most `partly built`.

Re-marked in round 49 (2026-12-11, audit of every row against its proof; see
docs/assessment/audit-49/growth.md). The engine suite was run (129 files, 2,568
tests, all passing) and each pass line was read against the test names. A row
that waits on a second reader or a native reader has no machine replacement yet
(LEDGER 4er) and stays at most partly built. Rows MS12 to MS15 are new.

## How to read it

Tools named here:

- **Engine tests** (`packages/engine/tests/marketing/`): vitest, run
  with `pnpm --filter engine test -- <file>`. They check arithmetic
  and rules as code; they never prove that a strategy is good.
- **The eval sheets** (`evals/marketing-strategist/`): scored by a
  second reader; no scored run is recorded.
- **Pack check**: `node tools/validate-pack.mjs skills/marketing-strategist`.

The agent counts as built only when every row has passed against the
work of a leading agency and the owner has seen the proof work (4en).
Today no row has had that last step.

## Summary of state

Built: 4 rows. Partly built: 10. Not built: 1. Rows: 15.

## Rows

### MS01. Situation analysis and research

- Mastery: reads the market, the client and the rivals from sources,
  with each claim traced, and says what is not known.
- Proof task: build the research dossier for the daleel example from
  public pages and the client's files.
- Measured by: the dossier template checklist; a second reader.
- Pass line: every claim has a source and a date; no figure is given
  that the sources do not carry; the reader re-finds each source.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/situation-analysis.md,
  skills/marketing-strategist/checklists/figures-not-given.md,
  skills/marketing-strategist/examples/dossier-daleel-home-care.md,
  packages/field-library/src/gather.ts,
  packages/field-library/tests/library.test.ts
- Gap: packages/field-library grades and scores rivals and builds a field study,
  and the web tools read pages, but no re-find trial exists and no scored run is
  recorded.
- Reference: Sharp, How Brands Grow (category facts); Kotler situation
  analysis. Technique only.

### MS02. Audience and segmentation

- Mastery: segments by need and behaviour, not by age alone, with a
  size for each and an honest note on how it was found.
- Proof task: segment the daleel audience and size each segment.
- Measured by: engine market-sizing figures tests; second reader.
- Pass line: every point holds: each segment has a size with its sources; sizes
  do not sum above the market; the reader finds each segment reachable.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/audience-segmentation.md,
  skills/marketing-strategist/frameworks/market-sizing.md,
  skills/marketing-strategist/examples/audience-survey-daleel-home-care.md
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
- Gap: Lint is proven (21 tests). The recall trial needs blind readers:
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
- Gap: Seven tests read and pass; the range is the widest spread of the rates
  given, not a probability, and no real history is read in.
### MS06. Channel and media planning

- Mastery: picks channels and splits money by job, reach against
  conversion, with the rule behind each split.
- Proof task: plan the media mix for daleel at two budgets.
- Measured by: engine plan-sizing tests; second reader.
- Pass line: every kind in the mix fits the budget or is left out and
  said so; the reader agrees each split follows the stated rule.
- State: partly built
- Backed by: packages/engine/src/marketing/plan-size.ts,
  packages/engine/tests/marketing/plan-sizing.test.ts,
  skills/marketing-strategist/frameworks/media-planning.md,
  skills/marketing-strategist/frameworks/organic-and-paid.md
- Gap: Sizing is proven (22 tests across plan-size and plan-sizing). The split
  logic against Binet and Field has no scored run and no reader.
- Reference: Binet and Field, The Long and the Short of It (60/40).

### MS07. Content pillars and campaigns

- Mastery: pillars that serve the position, with a campaign idea and
  a calendar tied to Gulf dates.
- Proof task: write pillars for tharwa and a campaign calendar over
  Ramadan and Eid.
- Measured by: engine Gulf calendar tests; second reader.
- Pass line: every date matches the calendar test; each pillar traces
  to the position; the reader finds the campaign idea clear.
- State: partly built
- Backed by: packages/engine/src/marketing/gulf-calendar-ramadan.ts,
  packages/engine/tests/marketing/gulf-calendar-ramadan.test.ts,
  skills/marketing-strategist/playbooks/content-pillars-campaigns.md,
  skills/marketing-strategist/examples/pillars-tharwa-advisory.md
- Gap: Dates are proven (13 Ramadan tests and 19 calendar tests). The campaign
  idea has no reader trial; the pillar-to-position trace is by reading.

### MS08. Competitor watch

- Mastery: a standing read of rivals' moves with what each means for
  the client, not a list of facts.
- Proof task: run the competitor watch for daleel twice a week apart
  and list what changed.
- Measured by: watch template checklist; second reader.
- Pass line: every point holds: each change has a source and a date; the reader
  finds each implication follows; nothing is carried over unchanged.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/competitor-watch.md,
  skills/marketing-strategist/examples/competitor-watch-daleel.md,
  skills/marketing-strategist/templates/competitor-watch.md,
  packages/contract/tests/marketing-art-competitor-watch.test.ts,
  packages/connect-meta/src/ad-library.ts
- Gap: The competitor-watch record has a test and the Meta ad library read is
  tested on fakes, but no code compares two visits and lists what changed; no
  scored reader.

### MS09. Strategy document and roadmap

- Mastery: a strategy a client signs and a team runs: choice, reason,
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
- Gap: No scored run and no signed real strategy to compare. The major-strategy
  rule is code (major.ts) but the quality of a strategy is not tested.
- Reference: Rumelt, Good Strategy Bad Strategy (the kernel).

### MS10. Effectiveness case

- Mastery: shows what a plan should return and how it will be proved,
  with the control or the baseline that would show it.
- Proof task: write the rimal effectiveness case with a test design.
- Measured by: a second reader with the IPA case format.
- Pass line: a stated measure, baseline and test; reader finds no
  claim the design cannot prove.
- State: partly built
- Backed by: skills/marketing-strategist/playbooks/effectiveness-case.md,
  skills/marketing-strategist/frameworks/test-and-learn.md,
  skills/marketing-strategist/examples/effectiveness-case-rimal-roastery.md
- Gap: no reader; no live test run.
- Reference: IPA Effectiveness Awards case format.

### MS11. Arabic and Gulf audience insight

- Mastery: reads Gulf audiences as they are: language by channel,
  family and season, trust and the role of the majlis and word of mouth.
- Proof task: write the audience note for an Arabic-speaking family
  buyer, read by a Gulf strategist.
- Measured by: a native strategist; no tool.
- Pass line: the reader accepts each insight as true to the market
  and finds no imported assumption.
- State: not built
- Backed by: skills/marketing-strategist/playbooks/gulf-audience-research.md,
  skills/marketing-strategist/frameworks/gulf-audience-research.md
- Gap: No native strategist reader and, under 4er, none is allowed. A machine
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
- Gap: Recorded callers only: no live answer-engine call runs without keys
  (4eg). The prompt set is the pack's, not read from the client's buyers.

### MS15. The Gulf states as separate markets

- Mastery: plans one offer for the UAE and Saudi Arabia (and the other four
  states) with their own week, language, licence and creator rules, each with a
  source.
- Proof task: write the market note for one offer in the UAE and in Saudi Arabia
  and run the plan dates through the calendar check for each country.
- Measured by: engine gulf-calendar-check tests; a machine reader on the note.
- Pass line: a Saudi plan is checked against its own week and days; every rule
  named cites a source in the gcc-markets sources file; 0 claims of licence
  clearance.
- State: partly built
- Backed by: packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/tests/marketing/gulf-calendar-check.test.ts,
  skills/gcc-markets/SKILL.md, skills/gcc-markets/saudi-licence-check.md,
  skills/gcc-markets/sources.md
- Gap: Dates are code; licence, creator-licence and language rules are text with
  no checker. Kuwait, Qatar, Bahrain and Oman have notes but no calendar proof
  beyond the week.
