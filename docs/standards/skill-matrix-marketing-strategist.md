# Skill matrix: the marketing strategist

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). Round 39, unit MX1. The shape is that of
`skill-matrix-web.md`: seven fields per row, and `built` means a proof
could be run today with the tool named and its pass line read from
the output. Knowledge in a pack alone is at most `partly built`.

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

Built: 2 rows. Partly built: 8. Not built: 1. Rows: 11.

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
  skills/marketing-strategist/examples/dossier-daleel-home-care.md
- Gap: no re-find trial; web reading tools exist but no scored run.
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
- Gap: no sizing code; no reader trial.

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
  packages/engine/tests/marketing/taste-lint.test.ts
- Gap: lint is proven; no reader trial.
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
- Gap: sizing is proven; the split logic has no scored run.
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
- Gap: dates are proven; the idea has no reader trial.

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
  skills/marketing-strategist/templates/competitor-watch.md
- Gap: no two-visit run; no scored reader.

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
- Gap: no scored run; no signed real strategy to compare.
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
- Gap: no named native reader; no scored note.
