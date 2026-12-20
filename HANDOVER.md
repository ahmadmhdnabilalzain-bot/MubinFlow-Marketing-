# Handover

## START HERE (lead, 20 December 2026: new account)

Updated: 2026-12-20T15:41Z

Rule 4uw: the lead pushes this file at least every 30 minutes while
work runs. Live state is in "Running now" below. Rule 4ux: when load
average >= cores, a new unit runs as a cloud sub-session.

The owner moved to this account after the old one hit its weekly limit.
Integration branch is now `claude/magical-wright-yhgtbn` (it holds all
of `claude/keen-hawking-l3f8cw`). Older state is in
`docs/history/handover-archive.md`.

- Why the limit went: product agent calls run on the session (no API
  key, 4us) and carried about 150k tokens of pool each with no cache
  hit; 6,753 such calls from 17 to 20 Dec logged 1.05 billion input
  tokens. Plus up to 30 sessions checked every 5 minutes.
- Owner rules today: 4up (at most 6 sessions, checks every 15 to 20
  minutes, workers read their brief only), 4uq (lean working; every
  brief carries `docs/briefs/lean-rules.md`), 4ur and 4ut (pool
  perfect: audit at zero per service, caching at 90 per cent), 4us (no
  API key until go-live), 4uv (gaps after the pool; clean injection).
- Plan: `docs/briefs/pool-plan.md` (stages 1 to 8). The owner asked to
  be told when the pool is green.
- Pool audit: `node tools/pool.mjs audit --full` (item lists in the
  git-ignored `lab/private/pool-audit/`). At 15:00: checks 1, 5, 6 at
  0; 2, 3, 4, 7 open, owned by FIX-MAP and FIX-GEN-PRICE.
- Caching (W-CACHE) is on the integration branch: pool before a
  boundary, 1-hour cache; live hit rate 87.6 to 96.3 per cent a call,
  90 to 92 per cent an order (`docs/verification/w-cache-run.txt`).
  Lead's call: the order brief stays after the boundary so all orders
  of a service share the cached pool; first call of a new role in an
  order reads 87.6 to 90.5 per cent.
- Running now (in-session Sonnet subagents in worktrees, each on its
  own branch; brief in `docs/briefs/`): FIX-MAP (`claude/fix-map`),
  FIX-GEN-PRICE (`claude/fix-gen-price`), W-SPEND-LOG
  (`claude/w-spend-log`), W-INGEST (`claude/w-ingest`), W-POOL-EXAM
  (`claude/w-pool-exam`, builds exams; sitting waits for audit 0),
  W-CI-GREEN (`claude/w-ci-green`, cloud sub-session: 19 quick-check
  failures on PR #66 plus missing acceptance records).
  W-FRESH merged: `npm run handover:fresh` (4uw, run before every
  push) and `npm run pick-host` (4ux, run before every launch).
  Merged today: W-PAUD, W-CONTRA, W-STUDY, W-PAUDIT, W-MERGE-SOC,
  FIX-SCOPE-TEXT, W-CACHE, W-LEAN, W-TIDY. FIX-PATH closed, no change.
- If this account stops: in a new session, fetch the five branches
  above, review each against its brief, merge what passes, re-run the
  audit; a branch with no push means re-run that brief.
- Draft PR #66 (integration to main): at 15:32 package-tests green,
  quick running on da9f34045 (earlier reds were stale generated
  files, fixed there). FIX-GEN-PRICE has pushed work in progress.
- fal: key saved on this account's Default environment; the owner
  upgraded the fal plan at 15:20 (balance restored). No fal call is
  made until picture work resumes (4tr); W-SPEND-LOG records each one.
- Not on GitHub from the old account: three pool-exam sessions
  (web, shared, logo) pushed nothing; they re-run at stage 5.

## State (lead, 20 December 2026, 08:37 UTC)

- Integration branch `claude/keen-hawking-l3f8cw`; draft PR to main.
  Owner rules this session: 4tb to 4ue in `LEDGER.md`, each mapped
  in `org/ledger-map/` with a debt row naming its unit. New: 4uc
  (one pass mark, 90), 4ud (pictures Nano Banana 3 via fal; Gemini
  Flash watches video), 4ue (four rival rows are owner exceptions).
- Visual making is paused (4tr) and judging is held (4ts, 4sm, 4ua):
  every unit is bugs, wiring and enforcement. The pre-make gate
  (`org/pre-make.json`) refuses picture work in code.
- Knowledge pool (4tt to 4tz, W-POOL, `docs/briefs/w-pool.md`): on
  `claude/w-pool`, on its branch (copies move out of git, judges'
  rubric to review-bar, cost cold and warm). Read-only audits of
  every service are in. The lead's rulings are in
  `docs/briefs/pool-fixes-rulings.md`; fix units, each on its own
  files: FIX-SOC, FIX-WEB (W-AUD-1), FIX-LOGO (W-AUD-2), FIX-ROLE
  (W-Xb), FIX-GEN (W-Xa), FIX-CD (W-T), FIX-AR (W-M). FIX-STD
  (ui-bans, judge standards, rubric to 90) waits for W-POOL.
- Generation loop (4ty) is on keen: `tools/lib/gen-loop.mjs`, review
  held in `org/gen-loop.json`. W-LOOP builds loopSession for runner
  steps; 17 sites open, ratchet in `org/gen-loop-sites.json`.
- UI bans: the lab baseline is at 0 breaches (W-UB-A/B, fixtures
  list `org/ui-bans-fixtures.json`).
- Mail: no sender drained the outbox; W-MAIL builds it (no real mail
  until the owner picks a provider).
- Tools suite (tsx loader): 5 failures at 7b0d5e7ef, each assigned
  (4me: W-I; 4dd, 4td, seatWork: W-N).
- Waiting on the owner: private preview host; Stripe live, email
  provider, VAPID, phone tool, prices. Brief v8 is signed by the
  owner at `/sign/orders/mubinflow-ae-site`; nobody types his word.

## Logo order machine (W-LOGO-M, 20 December 2026, `claude/w-logo-m`)

- Joined through `RunnerWiring.logo` (`packages/host-prod/src/
  logo-wiring.ts`); the verified payment alone pays it (`markLogoPaid`
  over `paymentRecord`). Events and files are service records
  (`logo-store.ts`); client moves go through `logoAct` (pick with its
  5-minute lock, more, feedback, one free change per piece by
  `decideRevision`, accept). Mails, 24 h reminder, 48 h silence (never
  for a regulated client) and delivery are `logo-client.ts`.
- Makers are labelled stand-ins (`logo-standin.ts`): no picture, no
  model call, USD 0; the approval seat says "ready to judge". The zip
  carries the registrar and host guides and the stamp files
  (`logo-stamp.ts`). Live run: `docs/verification/w-logo-m-run.txt`.
- Gaps: nothing writes `client-regulated` yet (absent means regulated,
  so silence never approves); the app's download page reads
  `social-delivery`, not `logo-delivery`; the real makers
  (`tools/lib/logo-run.mjs`) replace the stand-ins when the pause lifts;
  LOGO-09 (judging held) and LOGO-AR (gate) stay open.

## Approvals by seat (4rd; 20 December 2026, worker `claude/w-p-approvals`)

- Matrix: `org/approvals.json`. 10 matters (creative, copy, arabic,
  brand, strategy, client-comms, build-qa, performance, money-scope,
  governance), each with its seat (the artefact's sign-off seat), the
  seats it may consult, and `decisions` that are not artefacts
  (concept-go, support-entry, issue-reply, delivery-ready, launch-live,
  scope-change, refund-request). Escalation is the org chart's
  `reportsTo`; the managing director is final. `check-org` checks it.
- Engine: `tools/lib/approval-run.mjs` (return, consult, doubt,
  escalate, two returns, disagreement goes up), `approval-flow.mjs`
  (ready steps start side by side; a seat pulls a step back; a client's
  approved step is not ours), `approval-seats.mjs` (one metered call at
  the seat's model, with the order context), `approval-gate.mjs` (the
  order's `approvals` list and the trail), `approve-command.mjs`
  (`visual-flow.mjs approve <order> <artefact|decision> [--about ..]`).
- In the real flow: the make loop (`visual-flow-make.mjs`) sends a
  document the signer returned twice to the seat above (the store,
  engine `status.ts` and the contract envelope accept it only after two
  returns); the final seat's own returns hold it (`make-held`). "A
  person decides" is gone. A sign-off record of a matrix artefact needs
  the seat's approval on the order (`trailProblems`), so none is written
  by hand; only the client's typed word stands without one.
  `step-loop.mjs` `decider` and `approvalProblems` read the matrix.
  The 7-day issue replies use the matrix seat (the invented
  "account-director" is now `account-manager`).
- Kept, on purpose: the owner's go on our own site's five concepts is
  the client's own pick (the owner is the client there).
- Live run: `node tools/approvals-live.mjs`, filed in
  `docs/verification/approvals-orders-run.txt` (every matter, one
  send-back, one escalation after a consult that disagrees).
- Not mine, still red on the integration branch: `tools/ledger-map.test`
  (no records for 4ro to 4rv in `org/ledger-map/`: the lead's file).

## Latest (20 December 2026, 00:50 UTC)

- Paid preview run 2 (`lab/w-site-mubinflow/preview/run2.txt`, USD
  2.53): 0 of 5 passed. Councils 1, 3, 4, 5 got images but the judge
  was refused (am-35: the judge seam had no order context, so the
  hold saw no order); council-2's prompt was 4031 of 4000 chars twice
  (am-37). The preflight never checked the hold (am-36). All three
  fixed and tested (local commit); preflight 5 of 5 on the real order.
- The lead looked at the four unjudged images: right format, but they
  are not shown to the owner as passed (4nt). Waiting on the owner's
  yes for one more paid run.
- Not pushed: tools/ledger-map.test.mjs (4mx) fails by date: 15 debts
  (4ne 4nf 4nj 4nk 4nm 4nn 4nr 4nz 4oa 4ox 4pk 4pu 4px 4ol 4py) were
  due 2026-12-19 and cannot be moved (added + 2). They must be
  enforced before any push; asked the owner before starting.
- fal key added as a network secret on this account's Default env.
