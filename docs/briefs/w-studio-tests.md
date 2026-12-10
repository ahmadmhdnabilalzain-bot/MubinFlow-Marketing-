ROLE: WORKER

# Brief: the three red studio picture tests

`npm run check` fails on three rendered tests in `packages/studio`.
Two workers saw them fail on commits they had not touched, so the
failure predates the 2026-12-10 build:

- `tests/kinds-rendered.test.ts`, "a dissolve, rendered" (one run said
  `expected 4.56 > 20`);
- `tests/families/joins/joins-rendered.test.ts`, the shape-wipe joins
  `circle-open` and `slices`.

## Goal and done when

Find why each fails and fix the cause. Done when `npm run check` exits
0 on your branch and the reason for each failure is written in the
report.

## Decisions

1. **Fix the cause, not the test.** Fix the renderer or the join if it
   is wrong. If the test measures the wrong thing, for example a frame
   picked before the dissolve starts, correct the measurement and say
   why in the commit message. Never skip, loosen a threshold without a
   measured reason, or delete a test.
2. **If the cause is this machine** (the ffmpeg build, the headless
   browser or a missing font), say so with evidence: the same test
   passing with another input, or a frame dump. Make the test robust to
   it only where the picture is still proven.
3. **Out of scope:** every package but `packages/studio`, and every
   pack, brief, LEDGER and HANDOVER.

## Checks

```
pnpm install --frozen-lockfile
pnpm --filter @payroll/marketing-studio test
npm run check
node tools/check-lines.mjs
```

Run the three tests 5 times each after the fix. All runs must pass.

## Branch, time, report

Branch `claude/w-studio-tests`, cut from `claude/gallant-ptolemy-ow2xx9`.
About 90 minutes. Report to the lead session
(`session_013JoX2f6CmJZ8tHqNeYqcwr`) and repeat it as your final
message. Include:

- the cause of each failure;
- the files changed;
- the 5-run results;
- the `npm run check` exit code;
- anything left open.
