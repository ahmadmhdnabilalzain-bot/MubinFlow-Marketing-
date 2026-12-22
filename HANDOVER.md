# Handover

> STOP NOTICE (owner, 21 Dec 17:03Z): every session of the owner's OLD
> account (lead session_01MHFn2q..., W-OWN-SITE-3, FIX-SUITE-3,
> W-REPO-SURVEY-2) must stop now: run no paid step, no
> website-concept, and push nothing more. The new lead
> (session_01VEtrwk35GCShxK7z6Jiygu) owns every unit.

## START HERE (lead on the owner's next account, from 21 December)

Updated: 2026-12-22T20:05Z (lead)

The owner is moving to another account again. Nothing is lost: all
work is on GitHub, and this file, LEDGER.md and the chat record below
hold everything the owner said and decided.

Read, in this order:
1. CLAUDE.md (your role: lead), then this file.
2. LEDGER.md, newest entries first (latest: 4yx to 4zq).
3. docs/history/chat-2026-12-20-21.md: the owner's messages and the
   lead's replies of 20 and 21 December, word for word (emails, ids
   and keys removed; the repository is public). Read it so the owner
   never has to repeat themselves.
4. docs/history/handover-archive.md for older state.

Rule 4uw: push this file at least every 30 minutes while work runs.

## Current state (22 December, 20:05Z)

- The owner went to sleep at about 20:00Z ("keep going").
- 4zp, 4zq: the social seats never got his product document; everything a
  client gives belongs in one client profile that every service reads:
  claude/w-client-profile. claude/w-join-6 reviews and joins approve-form,
  no-operator, host-2, comments (all finished or finishing).
- 4zi, 4zj: people in our pictures look fake to the owner; his bar is a
  short video he sent. Cause: no code read the pool's picture guides, and
  our fixed words asked for "clean" pictures of an "AI character".
  claude/w-real-people (worktree wt-real) mends it by the written steps (4zk):
  cast, reference views, person on file, scenes on the best of Nano Banana 3,
  Flux 3.1 and Muse Image 2 (4zm), films on Muse Video 2; one film test.
- claude/w-pool-use (worktree wt-pool): knowledge is opened by the
  action in hand, not by the service ordered (4zl, 4zn); a missing guide is
  researched, used, recorded and filed, never a stop (4zo). No
  picture of a person is paid for elsewhere until it is joined.
- w-blocks is joined (df525b674).
- Joined since: w-site-frame, w-join-5, w-limits-3. A join left a name
  nobody defines in the design step; mended, and `npm run defined` finds
  such names in every tool from now on.
- Website: w-site-inner round 5 accepted; on its last round (new captures
  of our Marketing app: no "Behind", a fuller calendar; phone and Arabic
  captures; About's cards). Then: join, free rebuild, every page looked
  at, an independent look, and only then the owner is told.
- Also running: claude/w-no-operator (no stopped order waits for a person
  who is not there), w-host-2, w-approve-form.
- The owner refused the first carousel: it was not written for the buyer.
  4zd to 4zh hold his positioning (sell complete systems per sector,
  never modules; Marketing is one manager with our app in place of a
  team). Built by: claude/w-social-buyer (writer, buyer's check, new
  carousel), claude/w-positioning (questions, research, every service),
  claude/w-comments (a comment mends, is remembered, teaches; a campaign
  direction is picked first), claude/w-motion-story (film form). Two more
  lines are filed for the site: less paperwork, and one manager.

Lead session `session_01VEtrwk35GCShxK7z6Jiygu`. Owner decisions today:
LEDGER 4xy to 4zj.

- Own site (order mubinflow-ae-site): the whole-site build passed every
  gate of the flow at 16:50Z (jobs/mubinflow-ae-site/build). Nothing
  waits for the owner before the finished site (4yx). Not shown yet: an
  independent review runs, and four faults seen by the lead are being
  mended on claude/w-site-inner (headline in five lines at 1440, a
  paragraph said twice on the home page, one picture twice on Marketing,
  About's two screens) with the reviewer's findings on those pages;
  claude/w-site-frame mends the legal pages, 404, form, menu, product
  names, footer and share pictures. Then join both, build again (seat
  answers are cached,
  so it is free), look, and tell the owner. The command: `node --import
  tsx tools/site-build-run.mjs jobs/mubinflow-ae-site/order.json --go`
  (needs SITE_APP_URL, LIGHTHOUSE_BIN, the Arabic settings below).
- 4zc: the owner's change to approved words: `node --import tsx
  tools/client-wording.mjs <order.json> <change.json>`; the design is
  not paid for again.
- Social test (4yy, worktree /home/user/wt-social, branch
  claude/w-social-design, not yet joined): three pieces of Insurance
  Brokers: carousel, motion graphics, cinematic; English only (4yz).
  4zb: a photographed scene is wanted; every piece carries a scenario
  and a hook, never app screenshots alone, never an object that only
  stands for something. Carousel p1 is
  being written afresh for the buyer (4zd); approve later with
  `node --import tsx tools/social-order-run.mjs approve p1`. `redraw p1`
  draws it again free. p2 (motion) was one line on one template:
  claude/w-motion-story makes it a story of several beats; its script
  is then written again
  before the owner sees it (4xa). The Marketing set
  waits for its app.
- Limits that make no sense are removed (4za): claude/w-limits-1 and
  claude/w-limits-4 and claude/w-limits-3 are done; 3 is joined with 1.
- W-JOIN-5 session_01VEtrwk3xLW43hwfsJW1KW2 reviews and joins limits-1,
  limits-4, launch-screens and full-suite into claude/w-join-5;
  W-REVIEW-SOCIAL-DESIGN session_01VEtrwkGVQhoeT6HZRhx9je reviews the
  social branch: both run. W-FULL-SUITE is finished and archived.
- Helpers in this session: claude/w-host-2 (reviewed; live run left),
  claude/w-blocks (block library), claude/w-approve-form (an approval
  also covers the form's settings).
- Before a merge to main: three files over 5 MB under
  jobs/mubinflow-ae-site, and `npm run seo` on that job's old build.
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
