# The loops against the services stand: how the last join settles each clash

Read off a replay: core `claude/w-closed-loop` 2410ec01ae against
`claude/w-services-only-five` e7f946486c, with the page-check talk
`claude/w-talks-b2` 0888b3bae0. The hand-decided rules are in
`join-combines.md`. git reports 109 clashing files.

Services has since moved to 049b2fda51. That adds five clashes, in the
last section; the rest of that head is not replayed.

## Deleted on one side: stays deleted (32)

- The eight removed agents' `agent.md`, and
  `knowledge-index/business-kit-designer.json`.
- `skills/cro-specialist/checklists/test-readout-review.md` and 18 files
  in `skills/document-shapes/`.
- `packages/package-plan/tests/live.test.ts`,
  `tools/profile-pictures.mjs`, `tools/approvals-scenario.mjs` and its
  test.

## Generated: take either side, then `tools/lead/regen.sh`

- The 23 other `agents/*/agent.md`, `knowledge-index/`,
  `org/knowledge-pool.json`, `docs/pool-report/`,
  `docs/rules-register/lines.json`.

## Data

- `org/pool-ingests.json`: union of both sides' records, less any record
  either side removed, any whose file is gone and any naming
  `ugc-photo-video`. Then ingest again. Never merge by hand.
- `org/monitor/tool-bytes.json`: a measurement; measure again.
- `org/monitor/line-caps.json`: no cap is raised.

## Model by agent (services), channel or work name (loops)

`live-chat-player.ts`, `chat-people.ts`, `chat-presence.ts`,
`model-ask.ts`, `floor-seats.ts`, `job-adjust.ts` (the one home of the
build maker and reviewer), `client-flow-commands.mjs`,
`document-read.mjs`, `rich-ask.mjs`, `study-claude.mjs`,
`website-build-maker.mjs`, `website-motion-film.mjs`,
`website-motion-maker.mjs`, `second-read.mjs`, `action-gaps.mjs`,
`runner-wiring.ts`, `intake-watch.test.ts`, `strategy-statements.mjs`.

## Both sides' additions kept

- `bar-judge.mjs` (`blind` and the channel), `social-film-board.mjs`
  (seat and channel), `arabic-headlines.mjs` and `sdk-see.ts` (both
  imports), `approval-run.test.mjs` (new test, new title).
- `sector-bar-step.mjs`: `contacted()`, then `heard()`.
- `gen-loop-chat.mjs`: `talks: book.talks` on the record, and the gate
  is `ownerTerms([].concat(services))`.
- `toolhost-make.ts`: `marketingTaskPiece(run.task)`, with the talk task.
- `social-order-wiring.mjs`: the loops' `inDoor` wrapper.
- `six-orders.test.ts`: services' body, the agents' stand-in session.
- `stored-upgrade.ts`: the `profile` and `consult` upgrades; no upgrade
  for a removed document.
- `host-file/src/store-ops.ts`: one upgrade of journalled writes.
- `skills/cro-specialist/SKILL.md`: services' text, plus the loops' talk
  section word for word.

## git shows nothing, and the join breaks: do each of these

1. `contact-talk.mjs` imports `ruling`: the core calls it `readRuling`.
2. The same file's own confirmation reading gives way to the core's:
   `haveOf` is inside `settle`, so `have` only asks, with `HAVE_ASK`.
3. The contact stand-ins (`contact-check.test.mjs`,
   `talk-probes/contact-check.mjs`) tell the opener's own word apart by
   `"settled"` in the task; the core now calls that seat `reread`.
4. A side that does not confirm a ruling is asked twice: the test of a
   "no" gives two.
5. `org/talk-channels.json` needs a `noTalk` row for
   `tools/lib/stand-in-ask.mjs`.
6. `org/talk-work.json` names no removed document.
7. Scan every `.mjs` for undeclared names; run `tools/find-gone.mjs`
   and the line check.

## Added by 049b2fda51 (read, not replayed)

All in `packages/host-prod/src/`; each takes both sides.

- `ads-doors.ts`, `ads-edit.ts`, `read-back-wiring.ts`: the loops'
  `channel` beside services' `service` (read-back: the order's own, else
  `website`).
- `team-decide-step.ts`: the loops' `channel: "team-queue"` and `store`,
  with services' `service` and per-order `seat`.
- `ads-maker.ts`: the loops' two wordings (a reader's points, the
  client's change) with services' role name, `copywriter`.
