# Verification note: cro-specialist

Branch `claude/kb-cro-specialist`. Date 2026-12-06.

## What was built

A role pack for the Conversion Specialist: `SKILL.md` router; 18 playbooks;
22 frameworks; 4 templates; 5 worked examples; 2 checklists; `uae.md`;
`tools.md`; `sources.md` (118 sources). Evals in `evals/cro-specialist/`:
scenarios, rubrics and question sets (nine files).

## Coverage map

- Audit with heuristics and data: `playbooks/cro-audit.md`.
- Funnel analysis by segment: `playbooks/funnel-analysis.md`,
  `frameworks/analytics-for-cro.md`.
- User research: `playbooks/user-research.md`,
  `frameworks/survey-design.md`.
- Landing page specification: `playbooks/landing-page-spec.md`,
  `templates/landing-page-spec.md`.
- Hypotheses and backlog: `playbooks/hypotheses-and-backlog.md`.
- A/B test design and analysis: `playbooks/experiment-plan.md`,
  `frameworks/test-statistics.md`.
- Forms, lead flows, click-to-chat: `playbooks/forms-and-lead-flows.md`,
  `frameworks/form-design-evidence.md`, `frameworks/calls-to-action.md`.
- Store conversion: `playbooks/store-conversion.md`.
- Low-traffic pages: `playbooks/low-traffic-pages.md`,
  `examples/low-traffic-plan-tharwa-advisory.md`.
- Roll-out and learning: `playbooks/rollout-and-learning.md`.
- Heuristics, behaviour models and evidence:
  `frameworks/behaviour-models-and-evidence.md`.
- Message match, above the fold, five-second test:
  `frameworks/message-match-and-first-screen.md`.
- Trust and proof: `frameworks/trust-and-social-proof.md`.
- Friction and anxiety: `frameworks/friction-and-anxiety.md`.
- Page speed, mobile: `frameworks/page-speed-and-mobile.md`.
- Offers and dark patterns: `frameworks/offers-and-dark-patterns.md`.
- Testing tools after Google Optimize: `tools.md`.
- Benchmarks, micro and macro, lead quality:
  `frameworks/benchmarks-and-lead-quality.md`.
- Counting chat and phone conversions:
  `frameworks/conversion-counting.md`.
- Lead generation against e-commerce against booking:
  `frameworks/business-models-compared.md`.
- UAE angle: `uae.md`.

## Checks

- `node tools/validate-pack.mjs skills/cro-specialist`: pass.
- `node tools/check-lines.mjs`: pass.

## Second pass (2026-12-06)

- All sources opened during research are restored; no `[unverified]`
  tags remain.
- Re-opened on the live page and compared with the pack: Core Web
  Vitals thresholds, WCAG target size, the Evan Miller peeking figures,
  Baymard abandonment and product-page figures, GA4 key-event and
  funnel limits, the Google Optimize end date and partners, Clarity
  retention and sampling, the legal-firm VAT and consumer-protection
  summaries, DataReportal figures, NN/g attention figures,
  libphonenumber's UAE mobile pattern. One figure could not be
  re-read (Microsoft's sample-ratio cut-off) and was removed.
- `SKILL.md` gained "Acting alone"; playbooks name the artifacts they
  consume; fixture margins and rates are used in the examples.

## What remains

- Not confirmed from a primary page: Apple touch target size, how
  click-to-WhatsApp ads report conversions, a UAE price-display rule
  from the Federal Tax Authority, UAE rules on countdown timers and
  reference prices, any obligation to show a trade licence number on a
  site, the current share of cash on delivery in UAE orders, the share
  of UAE web traffic on mobile.
- Pay-later providers in UAE checkout are not named for lack of an
  official source.
- Test-statistics numbers are computed with the standard
  two-proportion formula; they are arithmetic, not cited figures.
- `sources.md` is longer than 300 lines; the standard no longer limits
  it, and the checker on this branch still reports that one failure.

## Alignment pass (2026-12-06)

- Acting alone rewritten in four columns; release, approval, review and
  pause words aligned to the hand-off standard.
- Templates carry the standard header and the two closing sections; the
  three artifact examples have their headers filled.
- Test rules link to the measurement pack's test statistics file and use
  its formula, thresholds and sample-ratio default; figures recomputed
  by script with that formula.
- Page weight budget is copied from the web-developer pack; events by
  the measurement pack's names; data protection status and moving dates
  follow the compliance and UAE market packs.
- Value of a conversion uses contribution and the fixture figures.

## Final round (2026-12-06)

- Each template holds its whole structure in one fenced block; the
  three artifact examples carry the same title line, header and `## `
  headings, with "Not known:" where a value is found later.
- The landing page spec names its main action in the Purpose section;
  events are copied from the measurement plan by its names.
- VAT display is written as the agency's working rule with a link to the
  compliance pack's consumer protection file.

## Mastery build (2026-12-10)

Branch `claude/mb-cro-specialist`. Five units added.

- Visitors from AI answers and agents: `playbooks/ai-referred-visitors.md`.
- Small-scale personalisation with a held-out control:
  `playbooks/small-scale-personalisation.md`.
- Session replay under the data law:
  `frameworks/session-replay-and-privacy.md`.
- Arabic and RTL evidence graded against practice:
  `frameworks/arabic-rtl-evidence.md`.
- Wallet and buy-now-pay-later test library:
  `frameworks/wallet-and-bnpl-tests.md`.
- Evals: scenarios 13 to 17 and their rubric entries.
- Sources S81 to S94 added; S33 reused.

Still to measure: every wallet and pay-later test result; the
personalisation holdout sizes on a real client; the AI segment on a
client's own analytics; Arabic page experiments. A second source for
the claim that independent studies find a small AI conversion gap was
not opened.

## Finishing pass (round 58, 2026-12-11, checked by automated readers)

Branch `claude/r58-cro-specialist`.

- Every file in the pack was read. No file was removed: no newer
  judgement file covers another, and no judgement content changed.
- Router: all 54 pack files are linked from `SKILL.md`; no link in the
  pack is dead (checked by script).
- Sources: all 118 entries are cited by at least one remaining file;
  none removed, no tag is undefined.
- Matrix `docs/standards/skill-matrix-cro-specialist.md`: version 3, a
  Taught in field on each of the 17 rows. No state changed, because
  teaching is never proof and no tool run changed.
- Round 59 (4er): release gates ("a person releases", "release by a
  person") in `SKILL.md`, `templates/landing-page-spec.md`,
  `templates/experiment-plan.md`,
  `playbooks/usability-tests-and-interviews.md` and the evals are
  kept and reworded: the client releases (release level, LEDGER
  4a), never automatically, after the automated gates pass
  (`experiment-stats`, `site-judge`, the accessibility walk,
  `arabic-check`, `reader-panel`). A test that spends the client's
  money or changes their live site always waits for the client's yes.
  Screen-reader, usability and reviewer lines in `tools.md`, the
  accessibility, research and
  heuristic files and the evals name those tools; no line says a
  person read, approved or checked the pack.
- No person has checked this pack; the Arabic review in
  `playbooks/arabic-reader-review.md` uses machine checks only.
