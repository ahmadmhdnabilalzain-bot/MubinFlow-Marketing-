ROLE: WORKER

# Brief: the finished film meets its true-peak limit every time

Branch `claude/w-loudness`, from the integration branch
`claude/gallant-ptolemy-ow2xx9`. Report to the lead session named
in your kickoff message with `send_message`, and repeat the report
as your final message. Timebox: 60 minutes.

## Goal and done-when

`packages/edit` `tests/loudnorm.test.ts` fails about one run in
three: its pink noise is random, and after the two loudness passes
and the AAC encoder the true peak sometimes ends 0.1 to 1.5 dB over
the limit. A fixed seed made the loud case fail every time; a
sample limiter after loudnorm made it worse. Done when:

- finishing measures the true peak of the ENCODED file and, while
  it is over the limit, lowers the gain and encodes again (a
  bounded number of passes, the report naming each pass), so the
  delivered file is always at or under the limit;
- the integrated loudness stays within 1 LU of the target;
- the test passes 20 runs in a row (show the loop and its output);
- `npm run check` passes.

## Scope

In: `packages/edit/src/loudnorm.ts`, `packages/edit/src/deliver.ts`
if the export path needs it, `packages/edit/tests/loudnorm.test.ts`
and new tests beside it. Out: every other file. No test is skipped,
weakened or given a wider limit.

## Decisions made

- The limit is the platform's; it is never raised to pass.
- Lowering gain is preferred to a limiter (a limiter was tried and
  made it worse).

## Checks to run

`pnpm install --frozen-lockfile`, then
`pnpm --filter @payroll/marketing-edit test`, the 20-run loop,
`node tools/check-lines.mjs`, `npm run check`.

## Report

What changed (files), the 20-run output summary, `npm run check`
result, anything left open.
