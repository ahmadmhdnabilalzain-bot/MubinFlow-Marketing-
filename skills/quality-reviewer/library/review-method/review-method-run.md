# Review method run: a bilingual piece, brief to hand-in

Read when a piece in Arabic and English (a campaign set, a landing hero,
a short film with captions) reaches you for review and must leave with a
decision, a cause for each fault and a record. It strings the methods of
this folder in one order. It sits under the pack's playbooks
([hold or release](../../playbooks/hold-or-release.md),
[critique rendered work](../../playbooks/critique-rendered-work.md)); those
decide, this one produces the evidence. Verified: 2026-12-14.

## Steps

1. **Take the signed brief and the version.** Done when you hold the
   brief as signed, the version id, the baseline (if a prior round
   exists) and the maker's change note.
2. **Cut the brief into traced lines**
   ([brief traceability](brief-traceability.md)).
   Done when each must has an id, a test and an owner.
3. **Fit the approach** (plan stage only, [approach fit](approach-fit.md)).
   Done when five scores and two rejected alternatives are written, or
   "plan stage passed; execution only".
4. **Write the test plan** ([test-case design](test-case-design.md)):
   partitions and boundaries for every field and limit, pairwise for the
   device and language matrix, a decision table for any rule set. Done
   when the plan is under the case limit and names what it leaves out.
5. **If a prior round exists, diff**
   ([regression review](regression-review.md)).
   Done when the two-column change list and the impact map are written and
   the "found, not stated" list is answered.
6. **Read the mechanical checks:** the output of the Arabic lint, probe
   and caption scripts where they apply (you have no command line) ([Arabic
   proof rows](arabic-proof-rows.md), [measured
   QC](../measured-qc/measured-qc-run.md)). Done when each finding is fixed or
   marked intended with a reason.
7. **Run the language checks:** back-translation of every number, name,
   condition and claim; panel read of the opening and call to action;
   register rubric on every Arabic line that carries tone
   ([back-translation](back-translation-panel.md),
   [register rubric](gulf-register-rubric.md)). Done when each line has a
   score and each 0 has a cause.
8. **Sample large batches by the plan**
   ([acceptance sampling](acceptance-sampling.md)).
   Done when the plan, the draw, the count and the rule applied are
   written.
9. **Group the faults** ([defect root cause](defect-root-cause.md)). Done
   when the faults are ranked by cause with the one change for each.
10. **Decide and write the hand-in:** release, hold or return, the
    matrix, the faults by cause, what was not checked. Done when a reader
    could repeat the review from the record.

## Quality gate

- Every must in the brief has pass, fail or held; no blank.
- Every number, name, date, price, phone and legal line was checked in
  both languages, with the back-translation score on record.
- No criterion 0 on register fit, address or cultural fit; no critical
  open.
- Every fault has place, evidence, expected, tier, code, one change.
- The not-checked list is written, with the reason for each item.
- A returned piece goes back with causes ranked, not a list of 40.

If any item fails the review is not complete, whatever the verdict says.

## Worked example 1 (invented)

Marwan Noor Optics, a spring promotion: three stills and a landing hero in
Arabic and English; 10 musts. A first round exists.
- Traceability: 10 musts, 9 answered; B6 (opening hours in the Arabic
  hero) has nothing. Forward gap, major.
- Test plan: price field partitions, the 42-character caption rule at
  41, 42 and 43, 3 viewports by 2 languages by 3 engines by 2 themes as 9
  pairwise runs.
- Regression: the maker says "only the price changed"; the diff finds the
  Arabic headline changed too. Found, not stated: asked; the maker had
  fixed a hamza. Impact map: the same headline sits in the story still;
  both rechecked.
- Lint: a Latin question mark in the hero line and mixed digits in the
  hours; fixed.
- Back-translation: the Arabic price line reads "from" as "only": 0, a
  critical. Panel of three: two mark the same word as stiff.
- Register: 12 of 16 with a 0 on steadiness. One change: formal Arabic
  throughout.
- Causes: three of the six faults trace to one cause, the price copied
  from a voice note ([defect root cause](defect-root-cause.md)).
- Decision: return, with 3 causes and their one changes each.

## Worked example 2 (invented)

Al Nakheel Mobile Car Wash, a batch of 400 localised story cards. Plan
from the sampling method: lot 400, AQL 1 per cent, LQ 8 per cent gives a
draw of 62 with up to 2 accepted (`oc-plan.mjs`, [run here]); critical
rows (the price, the phone, the booking link) are checked on all 400 by
script. Sample finds 3 faults, all one template.
Plan says reject; the cluster rule overrides the count: every card of that
template is checked, 80 cards, 11 faulty; the rest pass. Decision: return
the template's 80, accept the 320.

## Rejected alternatives

- A single reviewer reading everything top to bottom. It finds the first
  thing and misses the matrix; the order above makes each check find what
  the previous cannot see.
- One score for the whole piece. It cannot be repeated and gives the
  maker nothing to change.
- Skipping the plan stage "because the piece is made". The approach
  misfit then arrives as a late and expensive return.

## Choosing

- **A single asset with a short brief:** steps 1, 2, 6, 7 and 10, in a
  page.
- **A set or a film in two languages:** all ten steps.
- **A batch of the same asset:** steps 1, 2, 8, 9, 10 with the mechanical
  checks on all.
- **A returned piece back for a second round:** steps 5, 6, 7 on changes,
  9 and 10.
