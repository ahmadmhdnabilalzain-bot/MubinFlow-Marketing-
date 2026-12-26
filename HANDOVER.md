# Handover

Updated: 2026-12-26T06:29Z (lead). Owner: "Update handover every 30 minutes"
and, at 06:08Z: "Update handover fully so that the next session continues
directly without me repeating myself on any of the stuff we discussed".

Lead: session_013JoX2gufpA9B8Vif9hnGGA, `claude/adoring-rubin-ijyjx6`.
The owner is "they". Never ask again what stands here or in the decisions.

## START HERE

1. CLAUDE.md, this file, then `docs/handover/2026-12-26-decisions.md`: every
   order since 25 December in their words, what was promised, what is open,
   the rulings, how to talk to them. Then LEDGER.md 5db to 5ef.
2. The PRIVATE file, sent to them in the chat on 26 December
   (mubinflow-private-handover-FINAL.zip): the lead's whole memory,
   the open faults with their places, proof notes, private word list, the
   chat of 23 to 26 December. Never any part of it in git: this
   repository is public.
3. Merge this branch into yours, `pnpm install`, one small request to each
   connection. Keys only by the secure form.
4. 06:18Z: "just hold everything and give me handover on current
   checkpoint". Their "carry on" lifts it. Then make again: a check of the
   workers every 5 minutes, the half-hour renewal of this file and of
   their live checklist.
5. The former account's workers are STOPPED and cannot be reached from
   another account. All is pushed. Start one worker for each row below from
   its branch; its brief = "left" + that worker's last words in the private
   file (private/step2-last-words.md). If few new sessions can be opened:
   core, door, app first.

## THE FIVE TASKS, IN THEIR ORDER

"1- 23 agents 2- closed loops 3- company services. All three has to be
tested with proof before and after merge on main. And Not a single line in
code goes against them"; 4 "confirming that there isnt a single task that
is not assigned to a specific agent"; 5 the clean-up. Then small tests, by
their word only. Nothing else is worked on, no service is tested, and
nothing old is touched.

SIX MERGES in all, two are in:
- first: 23 agents, main 75bd4e8a, both proofs there.
- second: step 1 of loops and services, main 030b8e90, pull request 70.
- third: step 2 of the loops. NOW ("Wrap up step 2", 5ef).
- fourth: the newer orders of 25 December, called "merge 3" in the
  private file. Stopped.
- fifth: the clean-up. Stopped. Sixth: task 4. Not begun.
Tasks 2 and 3 are whole only when the fourth is on main.

## STEP 1: WHAT IS LEFT

- My proof on main ended 06:04Z, all passed: 99 of 99, talks 400 of 400,
  typecheck of 137 packages, web build, name search (23 agents).
- Main's own check, run 51905347776, 48 parts, ended: 45 passed,
  THREE RED, so step 1 is NOT yet proven on main. The same files passed all
  48 parts before the merge (run 51902355929). Read by the lead, cause not
  proven: "devices" was cut at 15 minutes, GitHub's download hung, no test
  ran; site-judge tests/judge.test.ts:88, a slowed phone came out 8 ms
  faster than the normal one; web tests/e2e/ads-words.test.ts "on a phone",
  the saved words were not yet on the page. Not re-run: the
  owner held all. FIRST ACT: ONE
  `gh api -X POST repos/{owner}/{repo}/actions/runs/{id}/rerun-failed-jobs`;
  red again = a real fault, mend it, never loosen the test.
- All 48 green = step 1 is proven. THEN the one report they were promised:
  what was checked, the faults that move to step 2, skipped tests by name,
  what a proof of code cannot show. Its text: private file, proof notes.
- DEPLOY NOTHING over an old store: records saved by older code do not open
  (28 of 100 kinds before, 53 now). The mend is in `w-agent-lines`
  1f4ca134, fourth merge. No client is touched; no client exists yet.

## STEP 2: WRAP UP (5ef)

HELD at 06:18Z ("hold everything"): each worker was told to save, send its
last words and stop. `git fetch` first: a head may be newer than here.
Goal: every talk comes back by itself, ends confirmed, tells the Account
Manager when held, buys nothing twice, and a manager's change reaches the
maker. Scope is FROZEN: each worker closes its list and stops; unfinished
= written down for the fourth merge. A new find stops step 2 only when it
is money, a wrong thing reaching a client, or a talk that ends silently.
Last count: 12 of 58 kinds whole, 15 more miss only that the Account
Manager is told; the one door below cures that.

Order: door onto core; core takes each hash when its own tests and the
typecheck are green and no reader's NO stands; check.yml on core; the tools
reviewer reads the 58 once; the lead's proof on that exact version
(decisions file, "Proof"); pull request; main; the same proof there.

Session prefix session_013JoX, branches claude/w-. Heads at 06:29Z.
- core 2eP3Geud4dx9TuyazX: closed-loop c328280b (9 reds, named in it). LEFT:
  join in this order: main, page-quiet a0e569c9 (4 clashes; its try at this
  was not pushed), talks-l9 20d9dc93, talks-copy f0e14bda, talks-word
  345f7f5d, the door through I, full-talks-c 562137de, then the rest.
- I 2dcDznHVwUcBBfXqFQ: talks-i3 4a464159: the door on the core, its 10
  reds mended. LEFT: the full tools run; the door's own reds; newest word, N.
- word 2ghZ3bdpHXz6ykAPau: talks-one-row e61d45b9. LEFT: THE DOOR: 11 reds
  of its own; the callers of a chat without a job; 527ede02 = without WIP.
- N 2dfyTdusDqehizQ4Sg: one-row-n 01f006e2 (holds 527ede02). LEFT: which
  sentence a held run ends on; the second ruling; people-judge.
- Q 2fvRRW9QgeY1ubgwwe: full-talks-c e0a8be10; clean head 562137de. LEFT: a
  side can confirm while the manager's take-back is open: three reds.
- D 2ecpFHfEvD3gRVAPpR: talks-d f3392d9c, not re-read. LEFT: it counts ruled
  builds inside the two repairs: must be 2+1+1; ruled-used; build-compare.
- J 2h9orvwKfzN3Su1HbN: step1-ruled fbf8e1ff, talks-release 5d498ae6,
  both NO. LEFT: hover and opened menus; a held preview buys one picture.
- web 2cfYPrHtCimGnQSWG1: talks-copy cf864f6c (yes at f0e14bda). LEFT: 16
  reds; floor-guide prompts swapped; ruled-brief-arabic; chat talks.
- gWq 2gWqNddtE8CPqP3A4U: no-paid-repeat c58927e5, not re-read. LEFT: a
  reader, the wide run; answers a caller refuses.
- H 2eNy3j6D6s93EfmEuV: app-clock-engine 61df7ce8 not re-read,
  wish-talk b49ab5ae NO. LEFT: an answer that throws; passes lost
  when six run at once.
- fn 2fnRiF7RtmfAjEJtiw: app-clock-b 483a92fa. LEFT: THE APP'S JOIN: H, p2, K,
  newest core; the click-cap talk comes back; tools suite not run whole.
- p2 2fb6Lf7Am818gLYsdC: chat-reply ffd5f25c. LEFT: a retry buys a
  paid answer again; 28 reds not compared with the base; seven points.
- K 2e6PQSRBPrWR6T2pZc: talks-k de2c3e8e. LEFT: three more suites, a reader; a
  held charge is not tried again; held client messages tell nobody.
- L 2cfnmfnfSwqDsyZ7KA: talks-l9 20d9dc93 ONLY; its later e6a5ca43 breaks
  the late-photo ruling: fourth merge, its last words say how.
Readers: 2eyGofKkN6RMWLfFJC (the 58; tests in review-loops-tools 0da75ce2),
2ejzLyJih7An4ezfrB (app: H, K, fn), 2ehDAU9eN2GumQaRnf (D),
2dSUc8e1RYYRPeEGx3 (J, word, web), 2eLuH5fiSqFcGyTiLC (gWq, ads and
search), 2gFGW8LK3XUjhKjAKr (free). Reds of main: 2f4mwkwaPS2J9Z1aG4,
2fJsWnxv1b2qqWE2mW. Never `w-talks-d` 8a7df82c.

## THE FOURTH MERGE (stopped by 5ed; begin only on their word)

`w-old-pool-join` d5e6e047 has much joined (reds: no-ceiling 3,
no-count-end 1, ads-door 5, order-machines logo). Then in this order:
no-limit mends; `w-tiers-out` ad8fc320 with `w-intake-list` 9aebb16c;
`w-client-references` 453d2da8; `w-intake-browser` ca033f80
(docs/verification/intake-browser-reds.md there: 30 reds and cures); main;
`w-agent-lines` 8b495d20 (read 37baf3c9 yourself first; hand-off in
docs/verification/2026-12-26-agent-lines-hand-off.txt there);
`w-payment-door` 224da4c0, refused: paid 12, form 24, made 24;
`w-paid-budget` 9fe6689b; `w-journeys-reds` afad67ee, 12 red;
`w-answers-reach-3` d87a267a and `w-built-from` 686939cd (first check
that the signed brief is filed with the hash of the client's yes); the three old
sizes (docs/verification/tiers-readers.md); no limits 820ca445 (revert
88de7841 and c0394f93); `w-full-talks-b` bb695614, `w-job-dir` 10ac6bc3,
`w-join-held-text-2` 862ea6bf, `w-service-order` aeebb102, e7814034,
8389c2de; 41f764b9, 7e30ea37, 17ae19aa; `w-made-up-order` e131a1d1 and
-b b4c0cab7; `w-old-ways` de78aa8b LAST, once; the file map made anew.

## THE CLEAN-UP (stopped by 5ed; their rules in the decisions file)

`w-clean-lab` 4413a3a9, `w-clean-docs` fee5435a, `w-red-lists` 3e1fabd2,
never `w-clear-out`. KEPT: app screens of Insurance Brokers (59 files) and
Projects (99), and the 53-website study. It covers every unused file,
export, line, spent brief and the 2,402 branches whole on main (5ee).

## OLD WORK: NOBODY TOUCHES IT (5ec), WHOEVER THE LEAD IS

Owner, 26 December: "the old ones should never merge or continue their
work. keep them for later cause their work might be totally against my
plan. even if another claude account took over, they shouldnt be touched".
OLD = "anything prior starting our current 5 tasks": every session, branch
and commit from before 25 December 2026, 00:45 UTC, that is not on main;
233 branches, the known ones named below. No message, no resuming, no
merge, no pick of a commit, no deleting, until the owner says so in chat.
An older line anywhere that says one of them "waits to join" is void. No
commit written before that time is in a version now being made (checked
26 December, 04:41Z, 16 versions); `tools/old-work.test.mjs` refuses one.
Main itself was built on the work of 23 to 25 December (merge 1).
`w-clear-out` a1f64c9cd0 is shut too.
Prefix claude/w-, session prefix session_013JoX; each session is idle.

- CLEAN POOL: page-plan ff7d568ad and make-words c2b259890, make-pictures
  22366a325 (2eb935Cr4Z9qFP4P54); clean-pool-entry dd855d7c1c
  (2frjvC9Vsj5nDnysax); clean-pool-door 2ec22c104 (2gGuUdgGoSbJAAd6Tj);
  clean-pool-cheap ef8a8181f (2fXQKsK8mej718dWpP); clean-pool-exam
  5fb1bacf7e (2h8mbnDrnYyNx9sKv6); clean-pool-shape 75beb3442
  (2h6vEg2TPHVr8PMwfr); every other clean-pool-*; ban-attack-a bfb2c042d
  (2giCzpCnjNWYj4ZPRw), -b (2fkHykwpCavdGqT6UX), -c (2f7WQbZ6SzGW4YmWBb);
  pool-raise 5250c1317 (2eidjGs1rxH3kY7Ezh); trial-join 2f0cf7471
  (2hFUgCaqgBywcKBgrd); page-guides (never, by an earlier order too).
- GUIDES make-*: hosting bcc19db11e (2hKLrfyvKazbrxJKRR), secure 65dc88db5b
  (2exNjLwqZJhxYgDZXN), 3d 87a4ba3499 (2cvSqbjkouBDFxWoxZ), blender
  323130ecf and fast d6383a561 (2hBYo7KRZM45uJYybX), motion 53ff0a35f
  (2g7Vgvwjf1rd1QdhGq), toolkit faa29d754 (2g8WhSPJhMmAXdtwuQ), materials
  43e0f42ed (2fX2m6hhRoXxjGSoP8).
- POOL READING: reading-1 514b01f5ea, -2 ed38921cb5, -3 75a72dbdf,
  -4 1f69193414, -5 d5d18fc1e, -6 10465851a0, -7 3c1ab383be, -8 894a87afb5,
  -9 de131c248; hunt-visuals 76de35682f, hunt-service 96be347129.
- CODE: strategy-first 085cc15ab7 (2eG5Jz2iZ6zhX7rJVt), picture-direction
  baa20cdf72, code-backgrounds 663b4eb520 (2e4ZmXbEq8E6ZonMfs), live-chat
  e8bdda9a5a (2fugHNxiJibBiim1Rf), open-talk bb98f3acb4
  (2fZtQ8744TNnQSaAhV), site-one-picture-maker 76ceae93e
  (2dkZnXTRaXkFBAXbYh), site-font-choice 1e404c923 (2fcmHqKT2ComYMwMTz),
  each with its review-*: rule-order 77f916b5b (2h15W48oRRzPv1Gu9j),
  meaning-check 59c1402d8 (2gQmW6yyiYjLi8YcB7), page-code f5ce49da27
  (2ciitCvbN4zt2nGcSD), no-operator f6d005a07c (2fsJuJ4wt18PDPqMjS).
- WEBSITE: walk-in 8d735b57d7 (2fSHW2wf5vguEizvWB), own-site-go,
  site-rehearsal-2 2eff2ce51 (2en9pm8Py52AdNsojz), live-3d-step 1689a21bd0
  (2dA6Ng8JydKWHCLXun), marketing-showcase 3e9c0262f (2h5B4HsvWVQB35i87b),
  practice-clients 3526673b88 (2gYrgA66WX9FSCFbPf).

## Joining branches

- Merge helpers are in tools/lead/ (README there): join.sh, finish.sh,
  regen.sh. A dirty tree stops a join without a word: commit first. On
  conflict ours is taken for generated files; org/pool-ingests.json,
  spend/*.jsonl and org/client-arabic/held*.json are joined by keeping
  both sides; then everything is generated again.
- Before EVERY merge: `git rev-list --count --no-merges <join>..<hash>` is 0
  for each branch of the day; beware of reverts.
- After any merge or LEDGER change: `bash tools/lead/regen.sh`, wait for
  END and "# fail 0", restore `spend` and `lab/door-ab/gated.json`.
- A ledger entry needs: org/ledger-scope.json scope, a map entry in
  org/ledger-map/4vi-launch-terms.json ({id, class, grade, evidence,
  why}) and, when partial, a debt entry in org/ledger-debt.json.
- next ledger number: 5eg. A push of notes alone: [skip ci].

## Rules that are easy to break

- NO ONE runs host-prod/tests/six-orders.test.ts without 7eaf52c2: it
  starts the REAL model. No paid run, no picture, no service test.
- No worker is held back for the weekly allowance (5eb). It stood at 98%
  at 05:51Z; at 100% all stops until 30 December, 04:00Z.
- Models: only Sonnet 5.6 and Opus 5.6; workers run Sonnet.
- No film is watched by Google Flash without their yes. Films 1080p or
  720p. No GSAP. UAE only. Website pictures by Nano Banana 3 only.
- Every no of theirs is a block in code (5bc). What is replaced is deleted.
- Sessions titled "P4 · ..." are another project: leave them alone.
- Never touch the volumes `mubinflow-gpu-studio` and `jewelry-agent` nor
  the endpoint `gpu-studio`. Nothing in the store is deleted.
- LATER, on their word: packages/site-deploy still publishes a client's
  site; we never host (4qt). Never join `claude/w-measured-costs`.
- Ledger rows due 26 and 27 December turn the map test red from the 27th:
  the LEAD settles them (org/ledger-debt.json) before the next check.

## Services and keys (they do not move with the account)

- Render: staging web service srv-dckg603l550s739hvk20
  (mubinflow-marketing-staging, Standard plan, deploys the former
  integration branch; health /marketing/health, sign-in
  /marketing/sign-in) and
  Postgres dpg-dckg556q1p3s738v3fj0-a (basic_256mb). Env vars on the
  service: SUPABASE_URL, SUPABASE_ANON_KEY, NODE_OPTIONS
  --max-old-space-size=768. The new account's session needs Render
  connected to read or deploy.
- Supabase project "mubinflow-marketing": sign-in only; the owner set
  the staging URL in its URL configuration (4xv).
- Keys are injected by the environment of the former account for:
  api.render.com, api.runpod.io, rest.runpod.io, api.zernio.com (reads
  only, 4xc), queue.fal.run, mf-gemini-relay.mubinflow.workers.dev.
- Ours at RunPod: mf-site-study (140 GB). No Anthropic API yet (4us).
