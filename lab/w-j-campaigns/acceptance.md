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

## Open gaps (so: not done)

1. **No real ports.** The real `SchedulePorts` (content from the social
   content order, order config, the Zernio secret, the connect link, the
   queue worker that calls `runPostUnit`, `maySpend`, the client's
   campaign approval screen) are not built; tests and the live run use
   fakes.
2. **Zernio ads paths are assumed** (`/ads/campaigns`, `/pause`,
   `/spend`); not in `skills/zernio`, not checked live.
3. **Real posting is untried** (owner's call): proven on a fake address.
4. **Rival gaps:** 142 rows: 0 closed, 107 building, 29 open, 6
   exceptions (UGC and influencers, 4so). No aspect row can close while
   judging is held (4sm). Open and not exceptions (4sn): ROI and
   attribution, community management, social listening, crisis,
   white-label, preflight testing, social commerce, growth add-on, price
   (4ro).
5. **Report is per period, not per month** (4nr).
6. **`tsc -p tsconfig.node.json` in worker-service fails** on
   `tests/silence.test.ts:115`; present on the base, not touched.
7. **File set:** `schedule-order-texts.ts`, tests and kit beside
   `schedule-order.ts`; `types.ts`, `jobs.ts`, `jobs-table.ts` edited with
   the lead's leave; a dependency added to
   `packages/worker-service/package.json` and `pnpm-lock.yaml`.
8. Tools suite: 28 fail on this branch against 27 on keen; the one
   difference was the generated rival-gaps index, since regenerated and
   its test passing (tools-suite.txt). The suite was not re-run in full
   after that.
9. No code checker or door trace was run: nothing here is a screen,
   page or picture (4ss).
