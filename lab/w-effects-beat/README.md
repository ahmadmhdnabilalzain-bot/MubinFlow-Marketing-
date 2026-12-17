# w-effects-beat: live run of the beat check (2026-12-17)

What was run, with the real tools, today (LEDGER 4kg):

- `node --import tsx tools/effects-demos.mjs`: builds the seven demo
  pages, the stills and the card atlas of packages/site-shaders.
- `node --import tsx tools/effects-measure.mjs`: phone frame rate and
  weight, filed in `measures.json`.
- `node --import tsx tools/effects-beat.mjs --round n`: captures each
  effect beside a rival's nearest piece (org/design-rivals.json) and
  judges the pair blind with the floor judge's seat (Claude Opus),
  filing org/effects-verdicts.json. Pictures of ours and the judge's
  own answers are in `pairs/<effect>--<rival>--<piece>--r<n>/`
  (`ours-*.png`, `answers.txt`); the usage line of every paid call is in
  `jobs/internal/INT-effects-beat/usage.jsonl`.
- `rivals/` holds the pictures and page notes taken of the rival sites
  while studying them. Pictures of other sites are never committed
  (LEDGER 4mg), so that folder and the `rival-*.png` of each pair stay
  on the working machine only. `tools/capture.mjs --video` was run on
  every rival; where it refused a heavy page or timed out (HorizonX,
  Lusion, Unicorn Studio, Aceternity) the stills came from
  `tools/lib/effects-shoot.mjs` instead.

Unit w-effects-beat-2 (same day): `tools/card-art.mjs` made the twelve
card pictures of the atlas (Nano Banana 3 through the relay, job
INT-card-art; usage in `jobs/internal/INT-card-art/usage.jsonl`) and
rounds 4 and 5 of the beat check judged twelve effects against
HorizonX, Aceternity UI and others. Pairs from rounds before 5 keep only
the judge's answers.
