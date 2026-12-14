# Review method: index

Unit H8 (U-review-method-and-language). Read this to find the file for a
method the reviewer uses beyond the measured rows: sampling plans, test
design, change review, defect causes, brief tracing, approach fit, Arabic
proofreading and register, claims, platform rules and provenance. Verified:
2026-12-14. Numbers measured on the host sit beside [measured
QC](../measured-qc/index.md); nothing here repeats it.

## Method files

- [Acceptance sampling](acceptance-sampling.md): plan (n, c) from two
  risks, the OC curve, lot rules, clusters.
- [Test-case design](test-case-design.md): partitions, boundaries,
  pairwise, decision tables, error guessing.
- [Regression review](regression-review.md): the diff, the impact map,
  the re-test rule, what a change score can say.
- [Defect root cause](defect-root-cause.md): the eight-field report,
  Pareto, five whys, cause map, the escape question.
- [Brief traceability](brief-traceability.md): the matrix, forward and
  backward gaps, a plan before spend.
- [Approach fit](approach-fit.md): five fit questions, the rejected
  alternatives row.
- [Arabic proofreading rows](arabic-proof-rows.md): four passes, lint,
  spelling rows, diacritics.
- [Back-translation and reader panel](back-translation-panel.md): blind
  back-translation, scores, panel size and reading.
- [Gulf register rubric](gulf-register-rubric.md): eight criteria,
  pass line, floors, two scorers.
- [Platform policy rows](platform-policy-rows.md): three layers, areas,
  dated reads, held rows.
- [Claim substantiation](claim-substantiation.md): claim kinds, evidence
  grades, run, qualify or refuse, the record.
- [Provenance check](provenance-check.md): manifests, bindings,
  validation states, what a file can prove.
- [C2PA validation](c2pa-validation.md): clauses, status codes as
  spelled, action and source-type fields, run-time check list.

## Playbooks

- [Review method run](review-method-run.md): a bilingual piece, brief to
  hand-in, gate, two worked examples.
- [Claims and provenance run](claims-and-provenance-run.md): a paid
  piece, claims, files, platforms, gate, two worked examples.

## Scripts

- [oc-plan.mjs](../../scripts/oc-plan.mjs): acceptance-plan chance and
  plan search; test beside it.
- [arabic-lint.mjs](../../scripts/arabic-lint.mjs): form checks on Arabic
  text; test beside it.
- [c2pa-sniff.mjs](../../scripts/c2pa-sniff.mjs): presence of a manifest
  in a file; never validates; test beside it.

## Questions

- `evals/quality-reviewer/review-method-questions.md` and
  `review-method-questions-2.md`: 37 questions with keys, 23 expert or
  selection, 8 selection.

## What this unit did not close

- ISO 2859-1 and its tables were not read (paid); no table is copied.
- ISPOR and WHO translation pages were not read; the back-translation
  steps are the reviewer's own pattern.
- Meta's Advertising Standards page did not render; no Meta rule is
  stated from a page read today.
- No C2PA validator and no SynthID detector was run; manifest signature
  and trust were not checked.
- No Arabic spell-checker was run; spelling rows are read by eye.
- The register rubric was not scored by two native readers in this unit;
  its pass line is a starting point to calibrate.
