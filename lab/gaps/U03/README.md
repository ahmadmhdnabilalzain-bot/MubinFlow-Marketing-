# U03 flow-gates: live run (16 Dec 2026)

Internal job INT-u03-flow-gates, cap USD 0.20 (`jobs/.../cap.json`),
paid call through the usage gateway.

- `review.md`: the real Gemini 4 Carbon creative-director route review
  (USD 0.0213), the judgement file of the signed step.
- `review-mismatch.md`: a first call (USD 0.0215) with a wrong task
  (a coffee order against MubinFlow's business read); the agent refused
  to judge it. Kept as it was run. Total spend USD 0.0428.
- `output.txt`: `node lab/gaps/U03/live.mjs`: no order file, stale
  one, no signed read, no review file, lead as recommender, third
  patch, owner asked to choose copy, then the signed step, recorded.
- `jobs/internal/INT-u03-flow-gates/records.json`: the filed record.
- `proofs.md`: fault planted, test failed, fault removed.

The business read is the one from the visual-flow live run
(`business-read.md`). The gates are called from
`tools/visual-flow.mjs` (refusals), gates in `tools/lib/step-gates.mjs`.
