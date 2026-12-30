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
- ledger debts: re-dating taken; rows 5dy and 5dz left out until their
  ledger entries join. Order with no service: checkout shows no price.

## The come-back clock wakes a silent hold (web)

`tools/logo-held-bridge.test.mjs` and `tools/talk-unfinished-bridge.test.mjs`
said that no time starts a held step again. By the lead's rule a talk with a
silent side or ruler is now asked again 10 minutes, 1 hour and every 6 hours
after it was held, so a day's tick runs the step. Still asserted: the same one
alarm and nothing made. A hold that is not silence is still never woken
(`tools/talk-clock.test.mjs`).
- N bf49f89582 and reader 30f692185d answer one red two ways: kept the
  reader (no service: the client chat asks), N's throw test left out.
- ledger debts: re-dating taken; rows 5dy and 5dz left out until their
  ledger entries join. Order with no service: checkout shows no price.

## Ruled copy is met only by the director's yes (web)

`tools/copy-review.test.mjs` counted two confirmations on a ruled copy talk,
one a side. The creative director now reads the pages made on the ruling and
says whether they pass, so their yes is a third. The channel probe's director,
never content before the ruling, passes the pages made on it
(`tools/talk-probes/copy-review.mjs`); `tools/copy-talk-stop.test.mjs` holds
the case where they never do. `tools/talk-refused-rewrite.test.mjs` had a
director who never passed the new page and still expected the ruling met; the
director now passes it.

## Arabic gate: the same line back is not an act (lead's ruling)

Under a ruling that the line does not stand, a rewrite that leaves every
ruled line as it was (marks, stretching and spaces aside) is asked once
more with the ruling, then held. Red first:
packages/arabic-gate/tests/same-line.test.ts.

Expectations changed: talk-ruling.test.ts and talk-restart.test.ts had a
writer that handed the same line back on the ruling and was approved; it
now changes the line.

## Arabic gate on the order tools' clock (lead's ruling)

The gate's talks lie in job files, so a silent reader, writer or manager
is now filed on the talk as silence: the sweep files a clocked row, the
next run asks that side afresh, and the row goes on the gate's own yes.
A ruler that gives no ruling now ends the run held with its record, where
it threw before. Red first: tools/arabic-gate-clock.test.mjs.

tools/talk-clock-kinds.test.mjs places each kind, by where a talk of it
is kept (app records or a job folder), on exactly one clock, and shows
neither clock takes up the other's talk. floor-judge has both homes (one
kind, not split: lead's ruling). read-back: not clocked, deleted in merge
3. floor-guide: on the app's clock, a todo row until that work joins.

## Arabic gate: the most calls for one text, with a writer that obeys

talk-limits.test.ts takes the join's version (41b8f691a5) and its writer
now changes the ruled line each time: its old one handed it back, is held
sooner, and proved a smaller number than can happen. Most calls of one
text over 4,000 seeded runs: 37 in one run with a new line every time,
38 where the writer repeats itself now and then (the one extra ask).
Most per seat, each over its own run: editor 6, second 5, writer 5,
ruler 9, receipts 18 (they add to 43; no one run holds all of them).

The "did the line change" check now uses the engine's one mark
(marketingMarkOf, lead's ruling; talk-mark.ts brought as in 98418bbc12).

## Release of a held talk, by service (lead's question)

No second release code is needed; each service already has its road.

| service | release in the product | test of the whole road |
|---|---|---|
| website | port release -> releaseRow | tools/website-held-bridge |
| logo | releaseLogo -> releaseRow | tools/logo-held-bridge |
| social content | releasePiece -> releaseRow | tools/social-held-bridge |
| search | marketingTalkReleased | tests/talk-held-search-d |
| paid ads | marketingTalkReleased | tests/talk-held-shelves-d |

The first three are released by an answer to the talk-held alarm, or by
the clock for a silent talk. website-held-bridge is new (the other four
existed); it fails with the port's release switched off.

## cards-drop: silence holds the talk

`tools/cards-drop-talk.test.mjs`: "asked twice, then the run stops" is now
"asked three times, then held". A silent seat is silence (asked thrice,
held, woken by the clock), not a failed run: the plain error stopped the
whole card step and left no talk for the clock to take up.

## second-read probe: the second stop is not the talk's hold

`tools/talk-probes/second-read.mjs` reads only what the talks still wait
for. After the second stop (LEDGER 4er) the approval stays held by design.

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

claude/w-answers-reach-2 (1fe74a5ffd): DO NOT JOIN. It stands on
46191bca4f, which holds 32 commits of claude/w-no-limits that are still
waiting; a merge would record them as joined and they could be lost.
The answers work and its data-loss fix are on claude/w-answers-reach-3,
cherry-picked on claude/w-org-23 7eafd080d7.
