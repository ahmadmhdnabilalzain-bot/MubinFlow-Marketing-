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

## Run 2, after merging w-no-reskin (lead's note)

Third paid call, job total USD 0.769 of the USD 1 cap (USD 0.247 this
call, `claude-opus-5-5`; answer in `verdict-c1.json.answers.txt`, the
earlier one in `answers-before-merge.txt`). With the re-skin question
and originality in the judge's task, Opus answered both in the asked
form: originality A 6, B 8, C 5, ours (D) 8; re-skin "no" for all three
floor sites, with a reason each. It again scored `null` for ours on
type and layout (a hero picture with no words or page), so the judge
refused: "floor judge: ours has no score for type, layout", and no
verdict was written. The gate's rule needs a number for every criterion
of ours; whether a words-free picture should be judged on those
criteria is the lead's call (floor-judge.ts, not mine).
