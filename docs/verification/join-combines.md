# The join: every combine decided by hand

For `claude/w-join-23-loops`, so the frozen join can repeat each one.
"Org" is the 23-agent side, "loop" the closed-loop side. Generated files
take either side and are regenerated (`tools/lead/regen.sh`); a removed
seat's folder stays deleted.

## The rule used

Keep both meanings: the model comes from the agent's line in
`org/runtime.json` (org); channel and work names, stand-in seams and
talk seats stay (loop).

## Model by agent, loop's channel or work name kept

- `apps/web/scripts/live-chat-player.ts`
- `apps/web/src/server/chat-people.ts`, `chat-presence.ts`
- `packages/host-prod/src/model-ask.ts`
- `packages/runner/src/floor-seats.ts`: org's writer and checker, the
  loop's ruler, each on its own model
- `packages/marketing/src/marketing/services/job-adjust.ts`
- `tools/lib/client-flow-commands.mjs`: the named model, else the seat's
- `tools/lib/document-read.mjs`: `sheetAsk` takes role, model and call
- `tools/lib/rich-ask.mjs`, `study-claude.mjs`, `usage.mjs`
- `tools/lib/website-makers.mjs`, `website-build-maker.mjs`,
  `website-motion-film.mjs`, `website-motion-maker.mjs`
- `tools/lib/second-read.mjs`, `action-gaps.mjs`: both import sets
- `tools/lib/people-talk.mjs`: the judge's own model
- `tools/lib/talk-costs.mjs`: an unpriced model is priced as the account
  manager's
- `tools/profile-pictures.mjs`, `strategy-statements.mjs`
- `tools/talk-probes/build-compare.mjs`, `media-review.mjs`,
  `picture-judge.mjs`, `rule-read.mjs`: stand-ins name an agent's model

## Both sides added something beside the other

- `tools/lib/bar-judge.mjs`: `blind` and the channel
- `tools/social-film-board.mjs`: the new seat and the channel
- `tools/lib/arabic-headlines.mjs`: both imports
- `tools/approval-run.test.mjs`: org's new test, loop's new title

## Loop's stand-in seam, org's no-override

- `tools/lib/social-order-wiring.mjs`: `own ?? sdkSession()`, no model
- `packages/host-prod/src/runner-wiring.ts`: the session is passed, no
  model
- `packages/intake-reader/src/sdk-see.ts`: both imports

## Merged by git without a conflict, and wrong: check these every time

- `tools/lib/social-order-wiring.mjs`: the social talk named `model`,
  which org had removed; it now takes the speaking role's model. Found
  by a scan for undeclared names over every script.
- `packages/marketing/src/marketing/services/floor-guide-talks.ts`: the
  talk kept the old writer and checker after org swapped the seats; it
  takes both from the seat constants (test
  `talk-share-d.test.ts` follows).
- `org/talk-channels.json`: the floor rows' sides.
- `tools/lib/talk-channels.mjs`: `claude-pair.mjs` holds two names and is
  no route to a model.
- `tools/lib/talk-report.mjs`, `count-talk-calls.mjs`, the hand-over
  tables in `docs/verification/`: removed seats renamed.
- `tools/lib/make-testkit.mjs`: the core's own join kept the call to
  `answered` and dropped the function; restored from `be743fac15`.
- `tools/pack-beat.mjs`, `media-review.test.mjs`, `named-calls.test.mjs`:
  new owner or role named.

## Core at 8ddf66ab78

- `tools/approvals-scenario.mjs` and its test: the core replaced them,
  so they stay deleted (org had only adjusted them).
- `packages/runner/tests/intake-watch.test.ts`: no model (org), the
  loop's words.
- `tools/lib/people-talk.mjs`: both imports; the judge's own model.
- `org/monitor/line-caps.json`: org's side (the core changed no value).
- `org/monitor/tool-bytes.json`: a measurement; take either side, then
  `vitest run tool-subsets` in `packages/runner` writes it.

## After the merges

1. `tools/find-gone.mjs`: 0 places.
2. Scan every `.mjs` for undeclared names (TypeScript `--checkJs`, codes
   2304, 2552, 18004): typecheck does not read them.
3. `tools/count-talk-calls.mjs` recounts `closed-loop-calls.md`.
4. A rename on one side (`agent-model` became `seat-model`) needs the
   other side's new imports moved too.

## Core 532d1d661d and services 7a937179d3

Settled by hand, both meanings kept:

- host store-ops (both), services/talks.ts (core's old-talk reading),
  m2a-kit.ts (core's job number with the services' ids).
- ads-doors, ads-edit: core's channel and the services' service.
- ads-maker: the services' copywriter, the core's reader correction.
- model-ask: a reader names channel and service; the seat's roster
  model; decideOf names its work step, campaign-build.
- read-back-wiring, team-decide-step: channel and service both.
- people-talk, rich-ask, second-read, two talk probes: imports in use.
- card-meaning test: both sides' tests. seo-reach: the services' mocks
  without the retired return count.
- managing-director SKILL.md: the core's line, without the link to a
  page the services removed.
- line caps: the services' lower figures. No cap raised.
- contact check: rules by stands; a ruling lifts a judgement only.
- world.ts: the logo zip's restored name. guide-seats test: no model
  setting. Review test: a document still made.
- talk-channels.json: the click-cap ask listed, no talk.

## Joining `claude/w-agent-lines` (agent lines, on `a8eccc1e9b`)

Found by trial merges on 2026-12-26. Generated files (agents, document
shapes, knowledge index, `org/monitor`): take either side, then
`npm run gen`. Keep this branch's meaning in each file below.

Against `claude/w-full-talks-b` (`bb6956144a`):

- `packages/contract/src/marketing-meeting.ts`,
  `marketing-art-meeting-notes.ts`: meetings are open-ended and texts are
  `marketingWhole()`; no `said(1, N)`, no set rounds or head count.
- `packages/marketing/src/marketing/services/meeting-text.ts`: the round
  is in the task id from the third on; no length is asked.
- `packages/arabic-gate/src/protocol.ts`, `tools/lib/approval-seats.mjs`,
  `packages/host-prod/src/search-doors.ts`: answers are asked "in full".
- `tools/lib/site-used.mjs`: keep this side. That branch shows only the
  first 6000 characters; row `5dp-shown` fails on it.

Against `claude/w-full-talks-c` (`d388c360ef`):

- `tools/lib/approval-seats.mjs`, `site-used.mjs`: as above.
- `tools/site-used-proofs.test.mjs`: a long source is shown whole.

Against `claude/w-old-pool-cut` (`7fdd20d04e`):

- `tools/lib/guide-audit.mjs`, `tools/social-briefing-prompts.mjs`: take
  that branch's pool cut and this branch's words (answers in full; a
  must-have is confirmed, never "defaulted").

Red on this branch until `w-full-talks-b` joins: rows `5dp-line` and
`5dp-toldcut`.

## Tests changed on the join

- hand-over-draft: draft-row floor 26 to 18. Nine rows left and one
  arrived; each with its cause is written above the test.
- mail-reader-door: the stand-in reader gives the `words` of its own
  that the watcher now requires.
## Old-pool cut onto join-chat (5dt)
- queue.ts: spend sink and long-run alarm kept; strict search gone.
- council-round.ts: no time limit (join) and no files-read map (cut).
- record.ts: end-event guard kept; no files-read list.
- runner.ts: long-run watch kept; pack reading, strict search, timer gone.
- intake-agents.ts: long first message read in parts kept; pack tools gone.
- floor-guide-question.test.ts: deleted with the guard it tested.
- Flow map and rules register rebuilt.
Runner test files the cut deletes (packages/runner/tests), all pack reading:
council-floor-guidelines, floor-seats, knowledge, pack-scope, packs,
review-retrieval, search-strict.
