# Handover

> STOP NOTICE (owner, 21 Dec 17:03Z): every session of the owner's OLD
> account (lead session_01MHFn2q..., W-OWN-SITE-3, FIX-SUITE-3,
> W-REPO-SURVEY-2) must stop now: run no paid step, no
> website-concept, and push nothing more. The new lead
> (session_01VEtrwk35GCShxK7z6Jiygu) owns every unit.

## START HERE (lead on the owner's next account, from 21 December)

Updated: 2026-12-21T16:31Z (new lead)

The owner is moving to another account again. Nothing is lost: all
work is on GitHub, and this file, LEDGER.md and the chat record below
hold everything the owner said and decided.

Read, in this order:
1. CLAUDE.md (your role: lead), then this file.
2. LEDGER.md, newest entries first (today: 4xe to 4xx).
3. docs/history/chat-2026-12-20-21.md: the owner's messages and the
   lead's replies of 20 and 21 December, word for word (emails, ids
   and keys removed; the repository is public). Read it so the owner
   never has to repeat themselves.
4. docs/history/handover-archive.md for older state.

Rule 4uw: push this file at least every 30 minutes while work runs.

## New lead's state (21 December, 16:31Z, new account)

Lead session `session_01VEtrwk35GCShxK7z6Jiygu` on the integration
branch. The old account's workers had stopped; none filed a final
report except W-REPO-SURVEY-2. Fresh Sonnet workers started:

- W-OWN-SITE-4: session_01VEtrwjGJDiu9jEKeNUgsxd, branch
  claude/w-own-site-3, brief docs/briefs/w-own-site-4.md.
- FIX-SUITE-4: session_01VEtrwkhmSLqc6khqX7iTHm, branch
  claude/fix-suite-3, brief docs/briefs/fix-suite-4.md.
- W-REVIEW repo-survey-2: session_01VEtrwoMKhuvznH6HdQAZiK, branch
  claude/w-review-repo-survey-2, brief docs/briefs/w-review.md.

- 16:52Z: W-OWN-SITE-4 fixed the root cause (am-39, sector-pattern
  list fed to maker and reviewer; tools/gate-lists-fed.test.mjs). The
  owner said go; the lead runs website-concept from the worktree
  /home/user/own-site (branch claude/w-own-site-3, MF_JOBS_ROOT=jobs,
  log lab/w-site-mubinflow/preview/concept-make12.txt). It needs the
  MubinFlow repo cloned read-only at
  /home/user/ahmadmhdnabilalzain-bot/mubinflow (commit 58e0daba).
- 17:01Z: the OLD account's lead (session_01MHFn2q...) and its
  W-OWN-SITE-3 and FIX-SUITE-3 workers are still alive and pushing:
  attempt 12 of website-concept (16:09-16:43, USD 10.71, refused on
  two headlines) and fix-suite-3 tip cf3394388 (reported green). The
  lead's run continues from attempt 12. Owner asked to stop the old
  sessions. W-BUILD-REHEARSAL started (session_01VEtrwkErvouN7xWa8EAZEL,
  branch claude/w-build-rehearsal, brief docs/briefs/
  w-build-rehearsal.md, on the MubinFlow-Marketing environment).
- 17:08Z: owner asked for a Fable sub-session (LEDGER 4xz): unit
  W-CONVERGE, session_01VEtrwneEv2jtJ2cRwEMVMz, branch
  claude/w-converge from claude/w-own-site-3, brief
  docs/briefs/w-converge.md (gates as data, pre-submit check tool).
- 18:14Z: keys saved on the MubinFlow-Marketing environment (fal,
  Gemini relay, Google relay, RunPod x3, ElevenLabs, Higgsfield;
  ScrapeCreators not); its setup script restored (plugins, pnpm,
  reranker). Owner decisions 4ya (live products only), 4yb (brief v9
  wording), 4yc (no pick window), 4yd (Fable specs, Sonnet builds).
  Fable W-CONVERGE stopped at spec (USD 13.93, 773f2f8c,
  docs/plan/w-converge-spec.md); W-CONVERGE-APPLY (Sonnet,
  session_01VEtrwo86i78w8S3fZpsEwJ) builds it; artifact_patch only on
  revise steps. Own-site spend so far USD 156.83, no concept approved.
  Diagnosis to the owner: concept calls read ~1.3M tokens each, a
  council plus 27-field documents; Gemini did it in one minute from
  the brief. Proposed: a short concept path (brief v9 + one-page rival
  note -> 4-5 concepts with first-screen pictures, visible-fact checks,
  owner pick). All paid concept runs HELD for the owner's answer.
- 18:34Z: owner approved the card concept path (4yg; Fable review
  docs/plan/concept-path-review.md on claude/w-concept-path, USD
  4.63) and ruled previews are made by Nano Banana with a fact check
  (4yh); no fictional-client benchmark, own site first (4yf). Running:
  W-CARDS-1 (session_01VEtrwmHBNCsexBKSW1KFBg, stage 1 text cards; the
  lead runs the paid text run), W-CONVERGE-APPLY, FIX-SUITE-5
  (session_01VEtrwk8wz2h8G8M49Ri7Ry), W-REVIEW build-rehearsal
  (session_01VEtrwksogaLoZ6q65gQYN5), W-REVIEW own-site-4
  (session_01VEtrwjzQGkp8FJjyxorfkL). W-BUILD-REHEARSAL done
  (d3b13cc6: Arabic headline gate, start on pick, bar, 4yc); parked:
  paid Arabic gate run for M6 and the old-window client copy.
  W-OWN-SITE-4 done (Amendments 11, 12; live-only and AI-word gates).
- 19:12Z: W-BUILD-REHEARSAL merged and accepted (review fixed 4).
  W-REVIEW own-site-4 fixed 9; claude/w-own-site-3 fast-forwarded to
  44d748f3f. W-CONVERGE-APPLY done (0096db58+; patch 271 B vs 68 KB;
  size ceilings are monitors per 4yi; agent-file cap being converted);
  needs an independent review, then merge. W-CARDS-1 built
  (2124a5272; rehearsal READY 6 of 12, preflight USD 0.33 a round);
  HELD before the paid run: its sheet used brief v8 text (business
  line, an agency line) and had no rivals; the worker is making
  amendments override the brief body and adding a rivals section
  (Odoo, Zoho, Dynamics 365, Salesforce, from live home pages). The
  lead runs the paid round from /home/user/cards (worktree,
  lead/cards-run) once the sheet is right. Workers now run narrow
  tests only; the lead runs the full set at integration.
- Keys: a card "Save the MubinFlow keys" was offered to the owner; a
  session the lead starts cannot ask for keys, one the owner starts can.
- Own site: attempt 11 of website-concept was refused by the flow's
  gates; reasons 15-19 show the step never gave the creative director
  the sector-pattern list its gate checks (wiring fault). W-OWN-SITE-4
  fixes that at its cause, resumes (no rerun, 4xx), gets the coded
  sign-off and renders concepts-written.md. No pictures (4xu).
- Environment `MubinFlow-Marketing` (env_0192RPNYns8UFp1CKfdrxtCG,
  personal, limited network: the service hosts plus package
  registries) made at 16:45Z; setup script installs pnpm deps and the
  reranker runtime and model (the creative director's search ran
  keyword-only without it). Start new workers on it. Keys are not on
  it yet: the owner adds them under Network secrets (the form cannot
  open from a session). Workers started before 16:45 run on Default
  (unrestricted, no keys). Site captures need any host: widen the
  network when a unit needs them.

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

## Workers still running at handover (old account)

Their sessions belong to the old account: the new lead cannot message
them. Each was told to push everything and leave its final report in
docs/verification on its branch. Fetch the branch, read the report,
re-run its checks, merge, accept (org/acceptance/<branch>.json).

1. W-OWN-SITE-3, branch `claude/w-own-site-3`, report
   docs/verification/w-own-site-3.txt. The mubinflow.ae site (our own
   website, order jobs/mubinflow-ae-site, judgeBy owner).
   - Spend cap lifted at 16:25Z (commit 3f1e68f54 on its branch,
     order spend cap "none", owner 4xx). Check that it is still "none"
     after the worker's next push.
   - Built today: whole-brief coverage gate (4xs,
     tools/lib/brief-coverage.mjs, concept-whole-offer.mjs), fresh-eyes
     sector check and sector study (4xt, tools/lib/fresh-eyes.mjs;
     captures private in lab/private/sector-study), owner-pick door
     before any picture (4xu, tools/lib/owner-pick.mjs), field-level
     repair x3, fresh member per dropped seat and --resume (4xx).
   - At 15:41 the council passed (resumed run 12); the creative
     director was writing the five concepts. Deliverable:
     jobs/mubinflow-ae-site/docs/concepts-written.md.
   - NEXT: send the five written concepts to the owner as text. No
     picture, preview or 3D until the owner names which to make; record
     the pick with `owner-pick`. The owner judges as a customer; no
     judge seat (4xe, 4xl).
   - Spend on this job was about USD 67 at 15:31 (most from refused
     council runs). No cap stops a run (4xx); report spend.
   - The spend file may still carry `--cap 70` from 15:20; 4xx removes
     it: check `spend` and remove the cap if the worker did not.
2. FIX-SUITE-3, branch `claude/fix-suite-3`, report
   docs/verification/fix-suite-3.txt. Slice 9: apps/web vitest had
   16 fail / 1041 pass (bundle-imports x3, client-numbers
   film-upload, e2e journeys, launch-walk social-content, rtl sign-up
   x2, sign-orders x6, sign-brief-arabic, social-view); also the tsc
   import '@payroll/marketing-piece-make' in
   packages/host-prod/src/vendor-gate.ts and the contract test
   marketing-floor-all "@zumadubai is in no group". DONE at 16:59:
   tip cf3394388, web vitest 1059/1059, tsc clean, contract 3800/3800,
   tools 6441/6451 (4t, and one test fixed after the run). Re-run,
   review, merge, then merge PR #66. Also align the seo-geo-standard
   list.md click-depth line to item 12 (2 clicks, owner list). Tests
   that read
   the live order must move onto a fixture copy; no assertion is
   weakened.
3. W-REPO-SURVEY-2, branch `claude/w-repo-survey-2`, brief
   docs/briefs/w-repo-survey-2.md, report
   docs/verification/repo-survey-2.txt and docs/plan/repo-survey-2.md.
   Ten repositories the owner sent (geo-seo-claude, scroll-world,
   thesvg, Motionsites claude-skill and six more). DONE at 16:25:
   commit d947add0d, report filed (2 ingested, 3 references, 4 and 6
   and ouibounce refused, scroll-kit resize fix with a live phone
   run). Still to do: re-run its checks, an independent review worker
   (w-review), merge, accept. Then tell the
   owner in a few lines what was added and what was refused, and why.

4. If any of the three stops before its report is on its branch (the
   old account is near its weekly limit), start a fresh worker on the
   new account from that branch with the same brief and the note
   above. Workers report to the old lead session by message, so the
   new lead reads results from the branch, never from a message.
5. Unmerged leftovers found at handover, check before deleting:
   claude/w-m-arabic (7 commits, 4me Arabic gating, 20 Dec),
   claude/w-g-ledger (1 commit, W-G2 approvals map, 20 Dec): merge if
   still wanted, else ask the owner to delete. claude/gs-wallet-pass
   is held on purpose (wallet passes wait for signing keys).
   claude/gap-lib-ui holds only a merge commit: nothing to take.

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
- Keys saved as network secrets on the OLD environment do not carry
  over: RunPod (api.runpod.io; network volume mubinflow-gpu-studio,
  60 GB, EU-RO-1, no pods running), Zernio (reads only, 4xc) and the
  Gemini relay. Ask the owner to save them again through the secure
  credential form when a step needs them. Never in chat.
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

1. Green suite (FIX-SUITE-3), then merge PR #66 (4bb).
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
