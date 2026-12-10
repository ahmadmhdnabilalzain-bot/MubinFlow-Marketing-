# @payroll/marketing-listening

The checks behind the social-listening pack, as code. Figures are
computed from labelled records; the agent's written numbers are not
trusted.

- `testQuery`: precision on a labelled sample of exactly 100 hits,
  with the Wilson interval; pass at 0.80, a one-draw sample does not
  pass.
- `testSentiment`: 200 posts, two labellers (kappa gate 0.60), a
  confusion table, per-class precision and recall, macro-F1, strata,
  and a verdict (pass, conditional, fail) at the pack's line.
- `shareOfVoice`, `compareVoice`: shares over original posts with the
  base on each; an untested rival query is refused; a move under
  3 points is noise.
- Every figure is a `Figure`: the value plus its `Base` (count, query
  version, period, source, language mix).

Pass lines are the pack's judgement and live in `PASS_LINES`. A verdict
means "within the rules we hold", not a certification. No platform is
called from this package.
