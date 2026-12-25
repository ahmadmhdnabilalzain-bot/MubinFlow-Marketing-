# Core against services: what the last join must watch

Read: `claude/w-closed-loop` 8ddf66ab78 against
`claude/w-services-packages` 186b56a989, by a throwaway merge (services'
side taken in every conflict) checked by typecheck, an undeclared-name
and missing-export scan, and the services branch's own checkers, each
against both parents alone.

## Clashes git does not show

- `packages/marketing/src/marketing/services/job-launch.ts` and
  `job-adjust.ts`: the loops keep `MARKETING_BUILD_MAKER` and
  `MARKETING_BUILD_REVIEWER` in the first, services in the second. The
  index then exports each twice (TS2308 in every package that reads it).
  Keep one home.
- `tools/review-talks-hold.test.mjs`: signs `cost-model` and `ops-review`,
  which services removed; its hand-over test then fails. It needs
  documents that are still sold.
- `tools/lib/contact-check.mjs` (new with services): reaches a model and
  is not on `org/talk-channels.json`. It needs a row or a `noTalk` line.
- `docs/verification/closed-loop-calls.md`: names removed documents;
  recount after the join.

## Conflicts where taking one side breaks callers

- `packages/host-prod/src/model-ask.ts`: without `channel` on `ReadOpts`,
  `ads-doors.ts`, `ads-edit.ts`, `read-back-wiring.ts` and
  `team-decide-step.ts` fail typecheck.
- `tools/lib/second-read.mjs`: services' side lacks `closeReads`,
  `openRead`, `readHeard` (`picture-remake.mjs`, `visual-flow-make.mjs`).
- `tools/lib/arabic-headlines.mjs`: lacks `rewritten`
  (`client-wording.mjs`).
- `tools/lib/rich-ask.mjs`: lacks the fifth argument (`website-makers.mjs`
  and two tests).
- `tools/lib/client-flow-commands.mjs`: lacks `liveAsk`'s third argument
  (`call-name-talks.test.mjs`).

## Conflicted files beyond the 17 already listed

`packages/host-prod/src/runner-wiring.ts`,
`packages/host-prod/tests/six-orders.test.ts`,
`packages/intake-reader/src/sdk-see.ts`,
`packages/marketing/src/marketing/services/job-adjust.ts`,
`packages/marketing/src/marketing/services/toolhost-make.ts`,
`packages/runner/src/floor-seats.ts`,
`packages/runner/tests/intake-watch.test.ts`,
`tools/approval-run.test.mjs`, `tools/lib/action-gaps.mjs`,
`tools/lib/arabic-headlines.mjs`, `tools/lib/bar-judge.mjs`,
`tools/lib/sector-bar-step.mjs`, `tools/lib/social-order-wiring.mjs`,
`tools/lib/study-claude.mjs`, `tools/profile-pictures.mjs`,
`tools/social-film-board.mjs`, `tools/strategy-statements.mjs`,
`org/monitor/line-caps.json`, `org/monitor/tool-bytes.json`; deleted on
one side: `packages/package-plan/tests/live.test.ts`,
`tools/approvals-scenario.mjs` and its test.

## Looked for and not found

No module the loops import is gone, no talk channel names a removed
service or a missing file, and no undeclared name appears.
