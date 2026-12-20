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
| The order: link, calendar, approve, post, campaign, monitor, report | `cd packages/worker-service && npx vitest run` (82 pass) | checks.txt |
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

## Open gaps (so: not done)

1. **Not wired into the clock.** `scheduleOrderJobs` is not called by
   `runJobs` (`jobs.ts`), and `JobPorts` (`types.ts`) has no
   `scheduleOrders` door. Both files are outside this unit's file set.
   A patch is in the report to the lead.
2. **No real ports.** The real `SchedulePorts` (content from the
   social content order U7, config from the order record, the Zernio
   secret, the connect link, the queue worker that calls
   `runPostUnit`, `maySpend`, campaign approval from the client's
   screen) are not built. Tests and the live run use fakes.
3. **Zernio ads paths are assumed.** `/ads/campaigns`, `/pause` and
   `/spend` are not in `skills/zernio`; they are not checked against
   Zernio's live docs. Nothing real has been sent.
4. **Real posting is untried** (owner's call): every platform is proven
   on a fake address only.
5. **Rival gaps:** 142 rows: 0 closed, 107 building, 29 open, 6
   exceptions (UGC and influencers, 4so). No aspect row can close:
   judging is held (4sm). Open rows: ROI and attribution, community
   management, social listening, crisis, white-label, preflight
   testing, social commerce, growth add-on, price (4ro).
6. **Report is per period, not per month** (4nr: a plan is a period the
   client chose). A 30-day period is monthly in effect.
7. **Silence and the 24-hour reminder are the order's own rule** here;
   the engine's `marketingSilenceVerdict` (silence.ts) is not reused.
   One rule in two places can drift: it should be one.
8. **`tests/silence.test.ts(115)` fails `tsc -p tsconfig.node.json`**;
   present on the base too, not touched.
9. **File set:** two files added beside `schedule-order.ts`
   (`schedule-order-texts.ts`, tests and kit) and one dependency added
   to `packages/worker-service/package.json` with `pnpm-lock.yaml`.
10. No code checker or door trace was run: nothing here is a screen,
    page or picture (4ss).
