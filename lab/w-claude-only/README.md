# w-claude-only: live scenarios (LEDGER 4kg, 4na, 4nb)

17 Dec 2026. Branch claude/w-claude-only. Claude seats only.

- `council4-rehearse.txt`: `visual-flow.mjs council --rehearse` for the
  lead-family-council4 order (a copy in `council4/`). Passed: the whole
  flow, every gate and the record step, three scripted members. The
  order has no floor guidelines yet, so it says so (a live run needs
  them first).
- `council4-preflight.txt`: `--preflight` with the real seats (an Opus
  creative director and two Sonnet seats). Worst case USD 7.57
  (director 3.85, each Sonnet seat 1.40, two slips 0.91). The 4mq gate
  refuses it under the job's USD 6 cap: with the director on Opus the
  cap must be raised before a live run. The Opus ceilings are the
  Sonnet ones times 2 (`org/council-claude-limits.json`, `opusFactor`),
  not yet measured on an Opus run.
- `verdict-c1.json.answers.txt`, `jobs/`: one real floor-gate judge call
  on `lab/landing-concepts/c1.jpg` (software sector), job cap USD 1.
  Two calls (the first run's answer was not filed): USD 0.285 and
  0.237, both `claude-opus-5-5`, in `jobs/internal/INT-claude-only/
  usage.jsonl`. Opus read the picture and three live captures as
  images and answered in the asked form, but scored `type: null` for
  ours (a hero picture with no words); the judge (`floor-judge.ts`,
  another unit's file) refuses a null for ours, so no verdict file was
  written: "floor judge: ours has no score for type". The earlier
  Gemini run scored such a picture 0.
- `fixtures/review.md`: the stand-in review file of the review-gate
  tests (it replaces a Gemini review file the gate no longer accepts).
