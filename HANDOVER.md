# Handover

> STOP NOTICE (owner, 21 Dec 17:03Z): every session of the owner's OLD
> account (lead session_01MHFn2q..., W-OWN-SITE-3, FIX-SUITE-3,
> W-REPO-SURVEY-2) must stop now: run no paid step, no
> website-concept, and push nothing more. The new lead
> (session_01VEtrwk35GCShxK7z6Jiygu) owns every unit.

## START HERE (lead on the owner's next account, from 21 December)

Updated: 2026-12-21T22:12Z (new lead)

The owner is moving to another account again. Nothing is lost: all
work is on GitHub, and this file, LEDGER.md and the chat record below
hold everything the owner said and decided.

Read, in this order:
1. CLAUDE.md (your role: lead), then this file.
2. LEDGER.md, newest entries first (today: 4xe to 4yq).
3. docs/history/chat-2026-12-20-21.md: the owner's messages and the
   lead's replies of 20 and 21 December, word for word (emails, ids
   and keys removed; the repository is public). Read it so the owner
   never has to repeat themselves.
4. docs/history/handover-archive.md for older state.

Rule 4uw: push this file at least every 30 minutes while work runs.

## Current state (21 December, 22:12Z)

Lead session `session_01VEtrwk35GCShxK7z6Jiygu` (new account). Owner
decisions today: LEDGER 4xy to 4ym. Detailed log of the day:
docs/history/handover-archive.md (top).

- Own site (order mubinflow-ae-site): the card concept path is live
  (4yg). Brief v9 signed by the owner (4yl; AM review under the
  one-step lift 4ym). First card round: 12 drafted, 6 kept, 5 shown,
  USD 0.62 (jobs/mubinflow-ae-site/docs/concept-cards.json on
  claude/w-cards-1). Shown to the owner; pick or steer pending.
  Gap: no MubinFlow - Marketing app screens on file (asked the owner).
- Owner picked card-s-3 "The Working Proof" (4yo). Card pictures: 5
  Nano Banana first screens in 100 s, USD 1.48 (claude/w-cards-2,
  jobs/mubinflow-ae-site/docs/card-preview).
- Owner since then: new sub-sessions on Sonnet 5.6 (4yp); every held
  review of order mubinflow-ae-site may run, one lift entry each (4yq,
  "allow all"); the app's agents move from 5.5 to 5.6 (4yr, to be
  written in LEDGER with the merge); websites have no five-minute
  change window (4yc).
- Known gap: the build step makes one static English page. The whole
  site (5 pages, English and Arabic, 3D and motion) is W-SITE-BUILD.
- PAID RUN STARTED 22:09Z on the lead's machine: `cards-expand --paid`
  of card-s-3 (order mubinflow-ae-site, lift 4yq version 31). One lift
  covers one review: if the review asks for changes, nothing is filed
  and a new lift entry is needed. After it: `signoff`, the Arabic
  headline gate, then pictures, design and build. If this session ended
  before the result was pushed, run it again from the joined code.
- Owner, 22:03Z: no limit on cost before launch, and tell them exactly
  what is going on (4ys, in the joined code's LEDGER).
- Joined on the lead's machine, NOT yet pushed (branch
  lead/integrate-2): own-site-3 with review-converge, fix-suite-6,
  cards 1 to 3 with their reviews, review-build-precheck,
  review-client-timeline round 2, marketing-screens with the `screens`
  command, LEDGER 4yp to 4ys. Full tools suite running on it.
- Running (22:12Z), none may do a paid run or open a PR:
  W-SITE-BUILD (session_01VEtrwm2YnYEWDq7cRQXT7w),
  W-SITE-DOCS (session_01VEtrwmQAnx3XvMYC2sBxoC, 3e76002cb) and its
  review (session_01VEtrwnSE6vSWh7WsFx9nwe),
  W-MODELS-56 (session_01VEtrwmb39QsbKpVGu4uEri),
  W-CARDS-4 (session_01VEtrwmJfufpDQ6ZGNan3Rf) and its review
  (session_01VEtrwjGDkccmKPW8V2eB6k),
  W-CARDS-APP (session_01VEtrwmCHBJoFaEo3iihADS),
  W-ACCEPT-REOPEN (session_01VEtrwmKpMjbHX2iESh68qY),
  W-CLIENT-TIMELINE, now claude/w-client-approve-docs
  (session_01VEtrwivSP8uQ5JyRZ61SzF); its round 3 is with the
  reviewer (session_01VEtrwo3DXTegmR16E3xFYb).
- host-prod "the payment reaches order.json and the build step runs"
  fails because its made-up concept has no approved Arabic headline;
  the gate is right, the test needs a filed concept.
- Merged into integration: W-REPO-SURVEY-2, W-BUILD-REHEARSAL (with
  review), FIX-SUITE-5. Full tools run here: 6418 pass, 41 fail; most
  are machine tools absent here (ffmpeg prores/webm, pysubs2, opencv,
  OTIO, hunspell); real ones are being fixed before PR #66 merges.
- Environment `MubinFlow-Marketing` (env_0192RPNYns8UFp1CKfdrxtCG):
  unrestricted network, keys saved (fal, Gemini and Google relays,
  RunPod x3, ElevenLabs, Higgsfield; not ScrapeCreators); setup script
  installs plugins, pnpm deps and the reranker. Default workspace still
  reinstalls many plugins (owner to paste the trimmed script).
- Old-account sessions were told to stop by notice (top of this file).
- Parked: paid Arabic gate run for working-step messages (M6) and the
  old pick-window client copy; KEEP_NOTE and FAMILY_RULE still mention
  "Coming soon" (old path); 36 acceptance records not done/reopened.
- Workers run narrow tests only; the lead runs the full set at
  integration.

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
