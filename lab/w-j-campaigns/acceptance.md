# W-J2 social-campaigns: acceptance record (LEDGER 4st)

Status: **NOT DONE**. Gaps are open (below). A worker's report is a
claim; the lead decides.

Every command was run from the repository root unless a folder is
named, on 2026-12-20, on branch `claude/w-j-campaigns`. Output is in
`lab/w-j-campaigns/checks.txt` (packages) and
`lab/w-j-campaigns/tools-suite.txt` (tools suite, against the base).

| Claim | Command | Filed output |
|-|-|-|
| Client's own accounts only, calendar, insights, campaign rules, fake | `cd packages/connect-zernio && npx vitest run` (22 pass) | checks.txt |
| Schedule gate (approval, 48 h silence, file, account, time, clash, label) | `cd packages/marketing && npx vitest run tests/marketing/services` | checks.txt |
| Post units: one per post and account, two at once | `cd packages/queue && npx vitest run` | checks.txt |
| The order: link, calendar, approve, post, campaign, monitor, report | `cd packages/worker-service && npx vitest run` (136 pass after the merge of keen) | checks.txt |
| Types | `npx tsc --noEmit` in the four packages | checks.txt |
| Line length | `node tools/check-lines.mjs` | checks.txt |
| Nothing new fails in the tools suite | `node --test tools/*.test.mjs` (run before the last edit of the report text; `node --test tools/period-model.test.mjs` re-run after it, in checks.txt) | tools-suite.txt, checks.txt |
| Rival gap file valid against the W-W2 schema | `fileProblems` and `launchGate` from `tools/lib/rival-gaps.mjs` of `claude/w-w-readiness` (file copied in, then removed) | not filed here: schema tool is not on this branch; re-run after merge |

Live run (4kg, on fakes, cost USD 0, no model call):
`lab/w-j-campaigns/live-run.txt`, made by
`cd packages/worker-service && node --import tsx ../../lab/w-j-campaigns/live-run.ts`.
It shows: accounts asked for, linked, calendar, approval by sign-in,
the 24-hour reminder, approval by 48 hours of silence, two posts to
the client's own account, a campaign approved at AED 200, the warning
at 170, the pause at 200, the period report in English and Arabic.
It found four faults in the first run (baseline of the wrong month,
English words in the Arabic report, a campaign offered before any post,
a report unit nothing read); all four were fixed and the run repeated.

Added after the lead's answers (checks.txt, same day):
- Wired into the clock: `scheduleOrders` in `JobPorts`, a `schedule-order`
  row in `jobs-table.ts`, `scheduleJobs` in `runJobs`; proof
  `packages/worker-service/tests/schedule-wiring.test.ts` (with the door
  the order runs; without it nothing is scheduled).
- One silence rule: the order and the gate both call the engine's
  `marketingSilenceVerdict` (exactly 48 hours still waits; "never" and
  regulated clients are refused); the reminder hour is the engine's
  `MARKETING_REMINDER_HOURS`, checked against `org/packages.json`.
- Rival gap file valid under the merged schema (`node --test
  tools/rival-gaps.test.mjs`, 24 pass); `docs/plan/rival-gaps.md`
  regenerated with `node tools/rival-gaps-index.mjs` (a generated file
  outside the unit's set; it failed the index test otherwise).

Round 3 (the lead's order: bug-first, then the real doors):

Faults found on my own code and fixed, each with a planted test in
`packages/worker-service/tests/schedule-order.test.ts`:
1. A post refused at send time stayed marked "sent" and was never tried
   again. It now goes back as a new attempt (unit key carries the attempt).
2. The send and the clock's tick both wrote the order's record, so a tick
   could overwrite the send's post id (the campaign needs it). The send now
   writes only its own record; the tick takes it in.
3. A Zernio connect link was fetched at every tick. Now once per platform.
4. An unpaid campaign threw and counted as a failure. It now waits and
   tells the client.
5. The worker never asked the spend rule for a post unit (the queue asks
   only when the plan has a need). The plan now names one Zernio request.

Real doors: `schedule-ports.ts` (order record, config, content from the
social order, campaign proposal and the client's approval state, the key
from a stored secret by name, `live` off refuses every send that posts or
spends), `schedule-post-handler.ts` (the queue's handler for `social-post`).
Proofs: `tests/schedule-ports.test.ts` (12), `packages/queue/tests/
schedule-chain.test.ts` (real queue: unpaid holds the unit, paid sends once,
the next tick takes the result in), live run on fakes:
`lab/w-j-campaigns/live-run-ports.txt` (command in checks.txt).

Round 4 (the lead's order: host assembly and the AI label):

- **Host assembly** (`packages/host-prod/src/schedule-doors.ts`): doors
  built from the host's own parts: records and queue in the database, the
  key by the name of its secret through the vault (never code), the run
  budget's spend rule (`spendGates(store).unit`, the worker's own gate),
  the client's profile for who must release a piece. The configuration
  entry is `vendors.zernio` in `config.ts` (`on`, `keySecret`, `live`
  default false, `agencyAccountIds`); the secret is checked with the
  others (`usedSecrets`). The queue kind `social-post` is in the default
  kinds table. `registerSchedule` puts the handler on the queue (the
  worker's start calls it) and `wiringOf` hands the ports to the runner,
  where `jobsEnv` sets `JobPorts.scheduleOrders`.
- **AI label**: `PostIn.aiGenerated`; the connector sends the label in the
  entry's `platformSpecificData` for Instagram and Facebook
  (`isAiGenerated`, in skills/zernio) and for TikTok (`is_aigc`) and
  YouTube (`containsSyntheticMedia`). The last two names are the
  platforms' own API names, not yet read in Zernio's live reference, so
  `LABEL_FIELDS` marks them `verified: false` (a test says so). Content is
  marked label-set only for platforms the connector sends a label to; any
  other stays held by the gate.
- **A regression caught by the tools suite and fixed**: `rules-u09b` loads
  `connect-zernio/src/rules.ts` straight in Node; an import I added
  (`./label`) did not resolve there. The label code now lives in
  `rules.ts` itself.
- `calendar()` no longer sets a weekly queue on the client's Zernio
  profile (a write that was not needed: every post has its own time).
- Proofs: `packages/host-prod/tests/schedule-doors.test.ts` (8) on the
  host's real database and queue, `packages/connect-zernio/tests/
  own-accounts.test.ts` (label), `host-run.txt` (verbose run).
  `tests/queue.test.ts` lists the new kind.

Round 5 (the lead's rows from the journeys' gap list, tests/journeys):

- **CAM-06 closed**: `scheduleMachine` (worker-service) is joined at
  `machinesOf` (host-prod) for the service `paid-social`: a paid order
  writes its record once, tells the client in both languages and, when
  the connector is joined, runs the clock at once (plan and calendar).
  With no connector it says the order is paid and waits. The client's
  Zernio profile is made once, by the order, behind `live`.
- **CAM-15, CAM-16 closed**: `scheduleWatch` in `allOrderWatch`: the
  scheduler's rules see the order; its close marks the record.
- Journeys, both languages: `social-campaigns` ("runs from sign-up on")
  and the CAM-06 and CAM-15/16 steps of `order-steps` pass (command in
  checks.txt: 6 pass, 4 fail; the 4 are CAM-10 and CAM-08 in en and ar).
- A fault found: a failed read of an order's record threw out of the
  order job and would have stopped the client's other jobs. It is now a
  "retrying" result, with a record of the fault.

## Open gaps (so: not done)

1. **CAM-10 not done**: no preview mail with a link to
   `/client/chat?piece=` is made for this service (the previews belong to
   the content order's pieces; nothing links them to this order).
2. **CAM-08 not done**: the order has no step that calls create, pause or
   the budget cap and `postPiece` and then tells the client of the
   delivery (a message whose key ends `/delivery`). My order posts through
   the connector and the queue; it does not use `piece-post`'s
   `postPiece`, and no delivery message is written.
3. **CAM-11 not done**: the pieces are not put in the store for the
   silence rule (`marketingSilenceVerdict` is used on the social order's
   own record instead).
4. **CAM-12 not done**: the one free revision (`decideRevision`) is not
   called by this order.
5. **The platforms and the budget are defaults**: Instagram and Facebook,
   30 days, no campaign, until the intake (U1) names the client's own.
6. **Posts carry text only**: no picture or video is attached
   (`mediaItems`); TikTok's required settings are not sent.
7. **TikTok and YouTube label field names are unverified** against
   Zernio's live reference.
8. **Zernio ads paths are assumed.**
9. **Nothing real was posted or spent**; `live` is off by default.
10. **Rival gaps:** 142 rows: 0 closed, 107 building, 29 open, 6
    exceptions (judging held, 4sm).
11. **Report is per period, not per month** (4nr).
12. tsc errors: only `packages/runner/src/runner.ts(192)` (from keen) in
    the packages that import it; `tsc -p tsconfig.node.json` in
    worker-service also fails on `tests/silence.test.ts:115`; four
    host-prod tests fail on keen too.
13. No code checker or door trace was run: nothing here is a screen,
    page or picture (4ss).
