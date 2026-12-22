# Handover

> STOP NOTICE (owner, 21 Dec 17:03Z): every session of the owner's OLD
> account (lead session_01MHFn2q..., W-OWN-SITE-3, FIX-SUITE-3,
> W-REPO-SURVEY-2) must stop now: run no paid step, no
> website-concept, and push nothing more. The new lead
> (session_01VEtrwk35GCShxK7z6Jiygu) owns every unit.

## START HERE (lead on the owner's next account, from 21 December)

Updated: 2026-12-21T23:38Z (new lead)

The owner is moving to another account again. Nothing is lost: all
work is on GitHub, and this file, LEDGER.md and the chat record below
hold everything the owner said and decided.

Read, in this order:
1. CLAUDE.md (your role: lead), then this file.
2. LEDGER.md, newest entries first (today: 4xe to 4yw).
3. docs/history/chat-2026-12-20-21.md: the owner's messages and the
   lead's replies of 20 and 21 December, word for word (emails, ids
   and keys removed; the repository is public). Read it so the owner
   never has to repeat themselves.
4. docs/history/handover-archive.md for older state.

Rule 4uw: push this file at least every 30 minutes while work runs.

## Current state (22 December, 07:20Z)

Lead session `session_01VEtrwk35GCShxK7z6Jiygu`. Owner decisions today:
LEDGER 4xy to 4yw. The day's log: docs/history/handover-archive.md (top).

- Own site (order mubinflow-ae-site): concept card-s-3 picked and signed
  (4yo). Measurement plan signed; website brief 4 and Arabic sheet 2
  signed by our agents, awaiting the owner. website-copy 1 was returned
  by the creative director; the PAID run of version 2 started 07:15Z
  (log copy2.log in the lead's scratchpad, records in the order's runs).
  When signed: the owner approves the three texts once, then visuals,
  design and build.
- Built and reviewed, on this branch: all 14 pages (7 in English, 7 in
  Arabic), five social links (4yw), contact form, deploy step for the
  form (dry run only; nothing deployed).
- Joined today after review: return path of documents, site build and
  inner pages, social order path, host start-up and settings, owner-rule
  checks, full-suite fixes. 850 site and rule tests pass at b8a92108c.
- Open for a card order to finish alone: the built page is compared with
  the approved picture only by hand (4qh): helper on
  claude/w-card-finish.
- Social test (4yu, 4yv): path reviewed (claude/w-review-social joined).
  Real run waits for designed layouts (all template families are held):
  claude/w-social-design. Then file the lifts of 4yv per step.
- Sub-sessions made 07:05Z, not started yet (the account's limit on
  running sessions; the owner's other projects hold the slots):
  W-GO-LIVE session_01VEtrwo4XQbKbj5Ds7GDBsU, W-HOST-2
  session_01VEtrwnQPUTvaZEywgJ4jKp, W-BLOCKS
  session_01VEtrwjc2sQsY6fBJgUMKdY. Running: W-FULL-SUITE
  session_01VEtrwkforyZXPnHkEopBwB. Workers report as text at the end of
  a turn: a message can stop on a permission question.
- The Arabic checkers must run on the machine that makes Arabic:
  `bash tools/arabic-tools-setup.sh`, then export ARABIC_TOOLS_PYTHON
  and CAMELTOOLS_DATA as it prints.
- For the owner at launch: the judging hold (4oj) stops every CLIENT
  order at the concept sign-off and at visuals, design, motion.

## Branches

- Integration: `claude/magical-wright-yhgtbn` (tip at handover is the
  commit that adds this file). Draft PR #66 to main is open; merge it
  once the suite and the PR check are green (4bb).
- Merge helper used by the last lead (not in the repo): fetch the
  branch, merge, and on conflict take ours for generated files
  (docs/pool-report, docs/rules-register, docs/ledger/rules-in-force.md,
  org/knowledge-pool.json, knowledge-index, org/web-blocks.json,
  skills/web-blocks, docs/plan/rival-gaps.md), merge
  org/pool-ingests.json by union, then regenerate (below).
- Regenerate after any merge or LEDGER change:
  `npm run -s gen && npm run -s gen:web-blocks &&
  node tools/build-pool.mjs && node tools/pool.mjs ingest-generated`,
  then `git checkout -- spend lab/door-ab/gated.json`, re-wrap
  org/pool-ingests.json with jsonOf from tools/lib/pool-ingest-check.mjs,
  and run `node tools/pool.mjs ingest-check`, `node tools/check-lines.mjs`
  and `node --test tools/ledger-map.test.mjs tools/ledger-scope.test.mjs`.
- A ledger entry needs: org/ledger-scope.json scope, a map entry in
  org/ledger-map/4vi-launch-terms.json ({id, class, grade, evidence,
  why}) and, when partial, a debt entry in org/ledger-debt.json.

## Services and keys (they do not move with the account)

- Render: staging web service srv-dckg603l550s739hvk20
  (mubinflow-marketing-staging, Standard plan, deploys the integration
  branch; health /marketing/health, sign-in /marketing/sign-in) and
  Postgres dpg-dckg556q1p3s738v3fj0-a (basic_256mb). Env vars on the
  service: SUPABASE_URL, SUPABASE_ANON_KEY, NODE_OPTIONS
  --max-old-space-size=768. The new account's session needs Render
  connected to read or deploy.
- Supabase project "mubinflow-marketing": sign-in only; the owner set
  the staging URL in its URL configuration (4xv).
- Keys: saved on the MubinFlow-Marketing environment (above). RunPod
  network volume mubinflow-gpu-studio, 60 GB, EU-RO-1, no pods. Zernio
  not saved yet (reads only, 4xc). Never ask for a key in chat.
- No Anthropic API until go-live (4us).

## Owner rulings of 21 December (detail in LEDGER.md)

- 4xe/4xl: the owner judges their own site; the regular creative
  director flow runs, only the judge is off.
- 4xm: builds outside social are instant, with a progress bar.
- 4xn/4xp: both owner website checklists apply; visuals win, built
  cheaply; UAE only; no compliance claims. 4xq: lead's technical calls
  (contrast 55-60%, self-hosted Inter and IBM Plex Sans Arabic, 44 px
  targets, no preloader, audits private).
- 4xr/4xs: every concept carries the whole signed brief, for every
  client and service; priority sets emphasis, never scope.
- 4xt: a concept reads as the client's real sector at first glance;
  study the sector's leaders first; fresh-eyes check.
- 4xu: on the owner's site, written concepts first; no pictures until
  the owner picks.
- 4xv: Supabase URL set by the owner.
- 4xx: no spend cap stops a run; repair the faulty field and resume
  the failed part; no blind reruns.
- Click depth: every core page within 2 clicks (the stricter owner
  list; docs/standards/seo-geo-bans.md item 12).

## Open after the running units

1. Fix the real suite failures, then merge PR #66 (4bb).
2. The owner's site: concepts, owner pick, build (instant, progress
   bar), owner review, deploy to the existing domain (4vi).
3. App visuals made by our own agents (4wx).
4. Fable session on the pool (4vn), then a Fable audit of the code
   (4vw); workers apply the findings.
5. Pool lines that say "does not need" trip the ambition door: reword
   through ingest (skills/web-developer core-web-vitals.md:38,
   scroll-and-frame-budgets.md:168, library/rich/playbook-3d-menu.md:116,
   skills/creative-director sector-luxury.md:35).
6. tools/lib/social-order-seams.mjs is over 300 lines: split it.
7. 4t (61 packs without a graded run against 60) waits for graded
   runs after go-live.
8. `npm run check` flags older acceptance records in org/acceptance
   (no "filed:" line, no uiBans or doorTrace, missing live file):
   fix them by re-running each unit's checks and refiling.
9. Owner approval needed to delete the branches claude/w-web200-service,
   -platform and -pool (they hold audit notes; the repo is public).

## Reporting to the owner

Short plain text: what changed, what it means, what is next, and any
decision that is theirs. The owner is not technical: make technical
calls and report outcomes. Ask once, with a recommendation, only for
what changes the public face, spends money, contacts people or
deletes live data.
