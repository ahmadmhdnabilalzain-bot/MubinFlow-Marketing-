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

## Open gaps (so: not done)

1. **The host does not assemble the doors yet.** `schedulePorts(doors)`
   exists and is tested, but no host file builds the doors from the real
   store, the secret vault, the queue's database and the config, and sets
   `JobPorts.scheduleOrders`. The config entry (`zernio.keySecret`,
   `redirectUrl`, `live`, agency account ids) is a type here
   (`ScheduleSettings`); it is not in `packages/host-prod/src/config.ts`.
2. **Nothing writes the order record** (`schedule-order-config`) when the
   service is paid, and no screen calls `approveCampaign` or shows the
   proposal. Both belong to the sign-up flow and the client app.
3. **Content fingerprint** is a hash of the caption and the picture file
   names, not of the picture bytes the client saw (the social order keeps
   names only).
4. **TikTok and YouTube pieces are held** ("label"): the AI label field is
   not sent by the connector, so the gate holds them rather than post
   unlabelled. Needs the field in `PostIn`.
5. **Zernio ads paths are assumed** (`/ads/campaigns`, `/pause`, `/spend`);
   not in `skills/zernio`, not checked live.
6. **Real posting and spending are untried** (owner's call); `live` is off
   by default in every test and run.
7. **Rival gaps:** 142 rows: 0 closed, 107 building, 29 open, 6 exceptions
   (UGC and influencers, 4so). No aspect row can close while judging is
   held (4sm).
8. **Report is per period, not per month** (4nr).
9. **`tsc -p tsconfig.node.json` in worker-service fails** on
   `tests/silence.test.ts:115`; present on keen, not touched.
10. No code checker or door trace was run: nothing here is a screen, page
    or picture (4ss).
