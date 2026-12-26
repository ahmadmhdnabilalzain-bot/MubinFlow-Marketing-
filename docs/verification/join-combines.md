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

## Tests changed on the join

- hand-over-draft: draft-row floor 26 to 18. Nine rows left and one
  arrived; each with its cause is written above the test.
- mail-reader-door: the stand-in reader gives the `words` of its own
  that the watcher now requires.
- talk-act-null: a row for contact-talk, stopped by letGo (only a
  ruling that stands lets a fault go).
- floors-doc: a removed seat reads "removed seat", not a code.
- read-back-service: the page call gives `keep`, which the core now
  requires (read-back-order.ts passes it in the product).
- intake-stages: the agent is shown the service by its listed name,
  "Social media content creation".
- hw1 and door-list (chat part): the `part` helper put back after the
  old road was deleted; one field typed as present.
- chat part: a value import of the runner entry from six packages broke
  the web build; they import "@payroll/marketing-runner/quiet" now.
- core: org/talk-content.json is in the knowledge map as gate data;
  contact-talk keeps its act-null row beside core's list.
- core made usage.mjs pull the whole tool tree into the web build: its
  lazy load of claude-ask is not bundled; talk-content imports its JSON.
- chat part: for merge 2 the chat is 041378c2a5. The commits after it
  (no-limits, old ways) are taken out again; merge 3 must revert that
  one commit to bring them back.
- K (d86f807aba): 49 clashes settled. Kept the join's seat models, removed
  seats and no rounds alarms; took K's talk-held alarm, director seat and
  the hold on an open bar talk.
- K: `seen` port and the ads `form` argument added to test stand-ins;
  the ads state keeps no `shown` list (K removed it).
- main (merge 1) taken in: only generated files clashed; rebuilt.
- core 10bc84544f: words kept whole (marketingSaid) over its clip; its
  film-bar hold taken; dead talk-guard rows removed.

## From the app join

## Arabic gate, most calls for one text: 42 became 37

`packages/arabic-gate/tests/talk-limits.test.ts`: total 42 to 37, ruler
10 to 9, receipts 20 to 18. The other four maxima did not move.

Cause: a verdict on a talk whose ruling still waits to be acted on now
goes to that talk (`marketingTalkVerdict` in
`packages/engine/src/marketing/talk-verdict.ts`) and opens no new one.
The gate meets this in one place only: a ruling given during the run
lifts one reader, and the same unchanged text is read again while the
other reader's ruling still waits for the writer. That reader's repeated
faults used to open a second dispute, with its own rulings and receipts,
over a matter already ruled and confirmed. The faults and the ruling
still go to the writer with the next rewrite.

So a needless call is gone and no confirmation is skipped:

- with only that line switched off, 40,000 scripted runs reach the old
  maxima (48 calls, 12 rulings); with it, 41 and 9;
- in 40,000 scripted runs, no approved text ends with a talk not
  confirmed or a ruling not acted on, with the line or without it;
- runs held with a talk not confirmed: 2,298 before, 2,180 now.

All figures are from scripted seats; no model was called.
- reader ced9070662 picked alone (app installs and customer lists out);
  its branch also carries chat work that waits for merge 3.

## From the core's join

## The interaction trial and the media review count their tries (A)

Neither counted a try after a ruling, so a faulted piece was never held;
the trial also read one refused page twice in a run. Code first. A page is
agent work: two new ones are read, then held. A media take is a paid make:
one more only, two in all (its test expectation is unchanged).

- interaction-trial, "a new page the director still faults": no look after
  one no; now one more new page is read, then held (LEDGER 5dp), and a
  refused page is never read again.
- interaction-trial, "says no on a later page": the held row after one no;
  now after two.

## Motion choice and film ruling (A)

Code: a ruling was redone twice (by the talk, then by followRuling, now
deleted), and the motion choice sent it as "The maker asks". Stand-ins:

- review-talks-followed: rulings are given in the asked shape; the motion
  maker changes its choice once ruled and its director says yes; the film
  makers say nothing of their own go.

## Chat, "two rounds, then the manager rules" (A)

The ruled reply was sent with no yes from the reviewer. The reviewer reads
the ruled reply before it goes, so the stand-in now says yes to it.

## Film script and ideas, an asker who says no or is silent (A)

These predate "a no sends the work back" (0c0df63d6a). Words cost no make:
two tries refused, the manager asked again, one more, then held; silence is
asked thrice and holds after one try.

- social-ruled-new-work: one try on a no, now three and two rulings. The
  film stand-in counts only checks of the ruled script; the director's
  readings before the ruling use the same ask and are not checks.
- clean-lab: a yes leaves no talks file; every talk kind asserted; its
  duplicate site-used skip row and stale option row dropped.
- reader b67c3b2744: its one composer (the contract function) replaces
  the gate composer; the dropped-stage guard now checks the real files.
- film-bar: core files the held row (needs a job) ruled or not; Ks case
  now passes the job and takes either wording of the hold.
## A held approval always has its row (web)
`tools/approval-run.test.mjs`, "the final seat decides; three returns hold
it": the run now names its order, and its last record is the held row. Why:
before, this hold filed no row, so no alarm went out and nothing could
release it (lead: after three returns a hold has its row like every talk).
Every other record is still an agent's decision.
- N bf49f89582 and reader 30f692185d answer one red two ways: kept the
  reader (no service: the client chat asks), N's throw test left out.
## Old-pool cut onto the 23-loops join (5dt)
Hand-settled; agent files, flow map, rules register, line counts rebuilt.
- contract marketing-tools.ts: cut's starter list, join's `part` sentence.
- floor-judge.ts: cut's removal of guideline ask and marks.
- reader-panel ruler.ts: join's ruling imports; cut drops the file reads.
- runner door-session.ts: cut drops the wrappers; join passes `model`.
- talk-share-d.test.ts: cut removes the floor-guide cases.
- action-steps.test.mjs: `ruled-` kept; `floor-guidelines` gone.
- action-steps.mjs: `ruled-` answers and the cut's null for no document.
- claude-ask.mjs: join's `asDecided`; cut drops passages.
- open-talk.mjs: cut's `roleWords`, join's `asDecided`.
- order-call-sites.mjs: join's site-used, cut side's opening moments.
- social-order-judge.mjs: join's talk imports; rule-step imports gone.
- social-order-senior.mjs: open talk still holds; guide receipt gone.
- visual-flow-make.mjs: join's split to visual-flow-filing.mjs kept.
- visual-flow-filing.mjs: cut's removal of the guide receipt applied.
- usage.mjs: cut removes guide gap filling.
- talk-maker.test.mjs: cases for the deleted gap handover removed.
- talk-guard-allowed.json: join's removal of both rows.
- website-interaction.test.mjs: join's cases, cut's deps, one call fewer.
- sector-bar-step.test.mjs: talk calls set aside; no points call.
- Deleted by the cut, only small join edits lost: pack-script-gates.json,
  floor-guide-guard/-prompts/-talks.ts, floor-seats.ts, packs.ts,
  gap-handover.mjs, rule-step-flows and social-receipt tests.
- After: endless-loops.json drops two stops whose loops the cut removed;
  old-pool-roads runs concept-judge and make-return (no exception left).
