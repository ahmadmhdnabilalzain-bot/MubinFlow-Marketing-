# Verification note: performance-lead

Built on branch `claude/kb-performance-lead`. Verified facts were
checked on 2026-12-06.

## What was built

- `skills/performance-lead/`: router (`SKILL.md`), 17 playbooks, 18
  frameworks, 2 templates, 4 worked examples, 10 checklists, `uae.md`,
  `tools.md` and `sources.md` with 50 sources.
- `evals/performance-lead/`: 9 files: scenarios and rubrics for the main, bar,
  CU and PP1 sets, and
  bar questions.

## Coverage map

- Review the channel strategy: `playbooks/strategy-review.md`,
  `worked/tharwa-strategy-review.md`.
- Allocate budget and pacing: `playbooks/budget-allocation.md`,
  `frameworks/allocation-and-pacing.md`, `templates/budget-allocation.md`,
  `examples/rimal-budget-allocation.md`.
- KPIs and guardrails: `playbooks/kpis-and-guardrails.md`.
- Sign off specialist plans: `playbooks/plan-signoff.md`, four
  `checklists/review-*.md`.
- Weekly review and `optimisation-plan`: `playbooks/weekly-review.md`,
  `templates/optimisation-plan.md`, `examples/daleel-optimisation-plan.md`.
- Diagnose underperformance: `playbooks/underperformance-diagnosis.md`,
  `worked/sahaab-diagnosis.md`.
- Launch-readiness gate: `playbooks/launch-readiness-gate.md`,
  `checklists/launch-readiness.md`.
- Scale up or down: `playbooks/scale-decision.md`,
  `frameworks/marginal-returns.md`.
- Measurement governance: `playbooks/measurement-governance.md`.
- SEO and paid search as one programme: `playbooks/seo-paid-programme.md`.
- Acting alone: `SKILL.md`.
- Performance story: `playbooks/performance-story.md`.
- Unit economics: `frameworks/unit-economics.md`.
- Blended against platform return: `frameworks/blended-vs-platform.md`.
- Demand creation and capture, brand cannibalisation:
  `frameworks/demand-creation-capture.md`.
- Creative as the lever: `frameworks/creative-lever.md`.
- Testing roadmap: `frameworks/testing-roadmap.md`.
- Lead quality and follow-up speed: `playbooks/lead-quality-loop.md`.
- Seasonality and auctions: `frameworks/seasonality-auction.md`,
  `playbooks/peak-season-plan.md`.
- Risk controls: `frameworks/risk-controls.md`.
- Governing platform automation: `frameworks/automation-governance.md`.
- Platform representative advice: `frameworks/platform-rep-advice.md`.
- Forecasting with ranges: `frameworks/forecasting-ranges.md`.
- UAE angle: `uae.md`. Tools: `tools.md`.

## Checks

- `node tools/validate-pack.mjs skills/performance-lead`: pass.
- `node tools/check-lines.mjs`: pass.
- Links to the shared packs `measurement`, `uae-market` and
  `compliance` are deferred by the checker until those packs merge.

## Second pass

- Worked examples now use the fixture margins and rates from the
  brief corrections; remaining cost lines are labelled assumptions.
- `optimisation-plan` template has a block per specialist.

## Review fixes

- Meta weekly-limit wording, month-cap wording, reserve sum, checks for
  `lifecycle-report`, Rimal example labelled as illustrative, one
  capacity rule, derived forecast band, optimisation score source.
- Pages that could not be opened on 2026-12-06 are tagged
  `[unverified]` where cited.

## Alignment pass

- Acting alone in four columns; templates carry the standard header,
  Open items and Hand-off; break-even on contribution with the fixture
  Rimal costs; dates follow the UAE market pack; the channel review of
  a strategy is a playbook output; capacity rule and safe stop unified.

## Final round

- Templates hold their structure in one fenced block; the two examples
  carry the same headings; owned-channel row added to the allocation;
  numbers follow the measurement pack tolerances and sample formula.

## Patch records

- The stage 2 patch records for both examples were closed in the
  examples or by adding template fields.

## What remains

- Client figures in the worked examples are fictional assumptions,
  labelled in each file.
- Source pages were read through search excerpts and page text; the
  independent reviewer should open each cited page.
- Ramadan 2027 dates depend on moon sighting and are marked expected.

## Finishing pass (round 58)

Checked by automated readers: the pack validator, the line checker and
the tool tests (counts in the round report).

- Router: every file in the pack is linked from `SKILL.md` and no link
  is dead. No file was removed; none is covered by a newer judgement
  file.
- Sources: every one of the 50 sources is cited by a remaining file.
- Matrix: `docs/standards/skill-matrix-performance-lead.md` gains a
  "Taught in" field per row and rows PL15 to PL18.
- Round 60: the person lines were reworded to name the automated reader
  or package (`packages/arabic-check`, `reader-panel`, `watch`,
  `ad-report`), or to say the client releases (release level, LEDGER
  4a). Kept as the client's or the owner's own: contract signatures,
  paying invoices, placing orders, presenting, coaching, and the
  agency lead's contact with platform staff. The two worked cases that
  were not artifacts moved to `worked/`; four playbooks were added for
  PL15 to PL18.
