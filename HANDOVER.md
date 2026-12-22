# Handover

> STOP NOTICE (owner, 21 Dec 17:03Z): every session of the owner's OLD
> account (lead session_01MHFn2q..., W-OWN-SITE-3, FIX-SUITE-3,
> W-REPO-SURVEY-2) must stop now: run no paid step, no
> website-concept, and push nothing more. The new lead
> (session_01VEtrwk35GCShxK7z6Jiygu) owns every unit.

## START HERE (lead on the owner's next account, from 21 December)

Updated: 2026-12-22T11:06Z (lead)

The owner is moving to another account again. Nothing is lost: all
work is on GitHub, and this file, LEDGER.md and the chat record below
hold everything the owner said and decided.

Read, in this order:
1. CLAUDE.md (your role: lead), then this file.
2. LEDGER.md, newest entries first (latest: 4yx to 4za).
3. docs/history/chat-2026-12-20-21.md: the owner's messages and the
   lead's replies of 20 and 21 December, word for word (emails, ids
   and keys removed; the repository is public). Read it so the owner
   never has to repeat themselves.
4. docs/history/handover-archive.md for older state.

Rule 4uw: push this file at least every 30 minutes while work runs.

## Current state (22 December, 11:06Z)

Lead session `session_01VEtrwk35GCShxK7z6Jiygu`. Owner decisions today:
LEDGER 4xy to 4za.

- Own site (order mubinflow-ae-site): concept card-s-3 picked (4yo).
  Brief 4, Arabic sheet 2 and copy 4 are signed by our seats; nothing
  waits for the owner before the finished site (4yx). Running: visuals,
  design, build, in one command: `node --import tsx
  tools/site-build-run.mjs jobs/mubinflow-ae-site/order.json --go`
  (needs SITE_APP_URL, LIGHTHOUSE_BIN, the Arabic settings below). Then
  read the site in both languages, compare with the picked card, and
  tell the owner it is ready.
- Social test (LEDGER 4yy, worktree /home/user/wt-social, branch
  claude/w-social-design): each product has its own set. Order
  mubinflow-social-1 is three pieces of Insurance Brokers: carousel,
  motion graphics, cinematic; no static post; English only (4yz). The
  carousel is designed and being checked by the creative director
  (`node --import tsx tools/social-order-run.mjs next --spend`). A
  video's script goes to the owner before it is made (4xa). The
  Marketing set waits for its app; its finished post is parked in
  jobs/mubinflow-social-1-marketing-parked.
- Website: text, pictures and design are filed. Build 6 was refused by
  small limits and faults in our own page code; all are mended with
  tests, and a free rebuild of all 14 pages passed every check. The home
  page's lower sections were then redrawn with real screens
  (claude/w-site-polish, joined at fa28a271c; its last fixes are still
  to join). Then: free rebuild, the paid build (build 7), look at every
  page, and only then tell the owner (4yx).
- Limits that make no sense are removed from the code, not raised
  (4za). W-LIMITS-1 (contract, engine)
  session_01VEtrwmj4MNWBsKXFNmmHme and W-LIMITS-4 (app, services,
  intake) session_01VEtrwnhSPeeJTU4i6n1b2P; the website tools and the
  card, social, film and money tools follow once their branches are in.
- Mended today, each with a test: a reviewer's exact words go straight
  into a returned copy; the Arabic check takes a reader's correction; a
  refused picture prompt goes back to its writer; every render names its
  prompt; no money limit on our own order (4ys); a card order skips the
  motion steps; the review lifts reach each step's own generations.
- Running helpers: "Make the card order finish by itself"
  (claude/w-card-finish: the built page against the approved picture,
  4qh; reviewed, its findings are being fixed: do not join before) and
  "Make social pieces English by default" (claude/w-social-lang, to join
  into claude/w-social-design).
- Sub-sessions: W-FULL-SUITE session_01VEtrwkforyZXPnHkEopBwB. Waiting
  for the account's limit: W-GO-LIVE session_01VEtrwo4XQbKbj5Ds7GDBsU,
  W-HOST-2 session_01VEtrwnQPUTvaZEywgJ4jKp, W-BLOCKS
  session_01VEtrwjc2sQsY6fBJgUMKdY.
- The Arabic checkers must run on the machine that makes Arabic:
  `bash tools/arabic-tools-setup.sh`, then export ARABIC_TOOLS_PYTHON
  and CAMELTOOLS_DATA as it prints.
- The owner's 12 repositories (22 December) were read: none is installed
  or copied. Ideas to build ourselves after the site and the four pieces:
  the phone check must also read a page's own `telephone` and `tel:`
  links (tools/lib/seo-geo-g-schema2.mjs `nap`, a real hole); demo films
  that zoom on clicks (site_film.py); ad fatigue against each ad's own
  best week; a moving first frame for reels; a caption check that the
  first spoken words are not lost.
- To ask the owner before 23 December: new due dates for the older
  owner rules, else the ledger-map test goes red.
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
