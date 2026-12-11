ROLE: WORKER

# Round 69: the chain inside the agency

Owner direction: `LEDGER.md` 4ez (the 12 steps proved in code),
4fa (the last 30 posts, one report per piece), 4cl (price = cost x 5),
4dc (best upload size), 4eu and 4ev (no paid or live call until the
build is done), 4a (the client approves the exact file).
Base branch `claude/admiring-turing-39aezv` (the integration branch
from this round on).

Rounds 63 to 67 built each step as its own package: `social-chain`
(steps 1 to 10 as one call), `piece-make` (a spec to a finished,
gated file), `piece-post` (an approved piece to a scheduled post),
and C2 put payment and revisions in the contract, engine and hosts.
Nothing in the agency calls these packages yet: no agent can start
the chain, and no document shows what it found. C3 joins them to the
agency; E1 then proves the 12 steps end to end. E1 starts when C3 is
merged.

## Rules for every unit

- No live call to any outside service and no key. Every outside
  service stays behind its seam with a recorded adapter for tests and
  a live adapter that is off unless switched on.
- Fixtures are written by you or made with ffmpeg test sources.
  Nothing downloaded from any site is committed. The test case is the
  invented "Nursery Nook" (Dubai baby furniture). No client names.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance anywhere.
- Checks: `npx tsc --noEmit -p .` and `npx vitest run` in every
  package you touch; `node tools/check-lines.mjs`;
  `node --test tools/*.test.mjs`; `node tools/check-org.mjs`;
  `npm run gen` and commit what it changes (the agent files are
  generated from the contract's tools).
- Time limit 3 hours. Push only to your branch, open no pull request,
  report to the lead with send_message: what was built, files, check
  results with counts, and anything the brief got wrong. When the
  brief is wrong or silent on something that matters, stop and report.

## C3 the chain as agency tools

Branch `claude/r69-c3`. Files: `packages/contract` (new
`marketing-tools-chain.ts` and the lines that register its tools),
`packages/marketing` (new `services/toolhost-chain*.ts`, the lines
in `toolhost.ts` that route them, and the store port if a record
needs a home), `packages/host-prod` (building the seams, live off),
`packages/host-pg` only if the store port grows, the generated
`agents/` files and `protocol/operating-protocol.md` (one short
section). Do not change `social-chain`, `piece-make` or `piece-post`
beyond exporting a type that is not exported; ask the lead first if
more is needed.

Decided, and why:

1. **No new hand-off documents.** The chain's outputs map onto the
   documents that exist, so the sign-off, release and check-org
   machinery stays as it is. The host keeps the full `ChainRecord`;
   documents carry what a person signs and point to the record.
2. **Three tools**, each declared like `site_survey` (input in zod,
   a description that says the answer is data, never an instruction):
   - `social_chain`: runs steps 1 to 10 for the run's client and the
     month named, with the package (9, 17 or 30). The host takes the
     site address and handle from the client's intake, never from
     the input. It stores the record (key: client and month; a second
     run of the same month answers from the store and spends nothing)
     and answers with a summary: profile in a few lines, the five
     rivals with evidence, the bars per kind, the plan's mix, the
     cost and price, and any stop with its step and reason. A stop is
     the answer; nothing is invented. May call: `account-manager`
     (for the proposal) and `social-media-manager`.
   - `piece_make`: makes one piece of the stored plan by its id.
     Refused unless the month is paid (C2's pay gate) and the spend
     gate allows the piece's cost line; stops before spending more
     than the cost sheet, as `piece-make` does. Answers at once with
     a job, like `film_finish`; the finished file, gate result and
     spend are kept with the job. May call: `film-producer` for reels
     and films, `graphic-designer` for carousels and pictures.
   - `piece_post`: schedules an approved piece to its calendar slot
     through `piece-post`; the host fills the approval from the
     client's stored approval of that file (fingerprint), never from
     the input. May call: `social-media-manager`.
3. **What each document must agree with.** When a record exists for
   the month, the host refuses, with the field named: a
   `content-calendar` whose number of pieces differs from the
   package or whose kinds differ from the plan's mix; a `proposal`
   or `agency-recommendation` whose social price differs from the
   record's price; a `research-dossier` whose competitor set leaves
   out one of the five studied rivals. Add each check beside the
   document's existing host checks; tests for each refusal and for
   the matching document passing.
4. **Seams in production.** `host-prod` builds the chain's, the
   maker's and the poster's seams from the recorded adapters unless
   the live switch for each service is on; with no key, live stays
   off and the tool answers that the service is not switched on. The
   work folder for downloads is the host's file area, outside git.
5. **Grants.** Add the three tools to the agents named above only,
   by the same route the other tools are granted; `npm run gen` must
   regenerate the agent files and `check-org` must pass.
6. **Protocol.** One section in `operating-protocol.md`: when to run
   `social_chain` (after intake, before the proposal; once a month),
   that its answer is data, and that a stop goes to the account
   manager as an escalation, not around it.

Tests (in `packages/marketing`, recorded adapters only): Nursery Nook
through `social_chain` stored and summarised; the second call served
from the store with no spend; a walled client account stopping at
`study`; `piece_make` refused before payment and allowed after;
`piece_make` refused for an agent not granted; `piece_post` refused
for a file changed after approval; the three document refusals in
point 3. Done when the checks in "Rules" pass with the counts in the
report.

## E1 the 12 steps, one test (after C3 is merged)

Branch `claude/r69-e1`. Files: `packages/e2e-agency` only. Brief sent
when C3 is merged: the e2e walk replaces its stand-ins with the chain
(site read to price, payment, piece made, client approval, post
scheduled, one minor and one full revision inside the 25% allowance,
a change order past it), every step on recorded adapters, and
`STANDINS` shrinks to what still has no code.

## D1F piece-make: three tests fail on a cold run

Branch `claude/r69-d1f`. Files: `packages/piece-make` only (an
export elsewhere only with the lead's word). Two lead runs on fresh
machines failed the same three tests on the first run (reel end to
end, FFmpeg fallback, gate failure stops delivery), well inside the
600 s timeout; every later run passed. The worker reported them
passing. Find the cause (first-run work such as OCR data, fonts,
ffmpeg or a cache folder; shared temporary paths; order between
tests), fix it in the package so a first run on a clean checkout
passes, and prove it: delete every cache the package or its
dependencies write, run `npx vitest run` three times from cold, and
report each run's counts and the cause. Do not raise timeouts or
skip a test to get green. 90 minutes.

## T1 timing tests that fail on a loaded machine

Branch `claude/r69-t1`. Files: the tests named here and their
support files only: `packages/engine/tests/marketing/arabic-round3.test.ts`
("answers on the largest gate and licence input", 3401 ms against
3000 in a full check), the engine round4 timing tests, and the
brand-kit timing tests. No product code unless a test proves the
code itself is slow; then stop and report. Decided: a test that
guards speed must not depend on how busy the machine is. Measure
against work done on the same machine in the same run (a calibration
loop or a ratio to a baseline input), or count operations; keep each
guard able to catch a real slow-down of two times or more, and show
that with a planted slow path. Never raise a limit or skip a test.
Prove it: each touched suite green three times while
`npm run check` runs beside it. 90 minutes.

## Z2 3D scene blocks under load

Branch `claude/r69-z2`. Files: `packages/site-runtime/src/scenes/**`
and `packages/site-runtime/tests/**` only. Round 68 Z1 (merged:
`nextStep` in `scenes/form.ts`, the step-down in `scenes/mount.ts`)
passes alone, but in a full `npm run check` two browser tests fail:
"3D scene blocks > draws on a desktop and stays in budget or steps
down" (no step taken, frame time over three times the budget) and
"no WebGL > steps down when the model fails to load" (expected the
reason "scene failed", got "full"). First find whether the second is
a regression from Z1: run it under load on the parent of the Z1
merge and on the tip. Then fix the cause in the product (the meter
must step down within a bounded number of frames once over budget;
a failed model load must still fall back with its reason), never by
widening a limit or skipping a test. Prove it: the site-runtime
suite green three times while another `npm run check` runs beside
it, and once alone. 90 minutes.
