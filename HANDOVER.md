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
2. LEDGER.md, newest entries first (today: 4xe to 4yt).
3. docs/history/chat-2026-12-20-21.md: the owner's messages and the
   lead's replies of 20 and 21 December, word for word (emails, ids
   and keys removed; the repository is public). Read it so the owner
   never has to repeat themselves.
4. docs/history/handover-archive.md for older state.

Rule 4uw: push this file at least every 30 minutes while work runs.

## Current state (22 December, 03:01Z)

Lead session `session_01VEtrwk35GCShxK7z6Jiygu` (new account). Owner
decisions today: LEDGER 4xy to 4yt. Detailed log of the day:
docs/history/handover-archive.md (top).

- Own site (order mubinflow-ae-site): the card concept path is live
  (4yg). Brief v9 signed (4yl, 4ym). Owner picked card-s-3 "The Working
  Proof" (4yo).
- CONCEPT APPROVED 22:47Z: the picked card was written out as a whole
  page, sent back twice by the creative director's review (11 points,
  then 2) and approved at version 33. It is filed on the order. The
  three reviews: jobs/mubinflow-ae-site/docs/website-concept-review-*.
- SIGNED 22:57Z on that review through the flow's `step` command; the
  picked picture is filed; the client's own Privacy and Terms texts
  (English and Arabic) are filed with `legal`.
- website-brief v2 made, reviewed and SIGNED 23:59Z (USD 1.77). Its
  code-filled rows still need: the Marketing screens in proof (the
  signer bars them until then), "as filed" wording, repeated open items,
  hand-off dates. W-SITE-DOCS fixes these and adds `firstScreen` to
  website-copy; then a clean version for the client's approval.
- measurement-plan v1 was RETURNED at 00:04Z by the account manager (10
  points, USD 0.86): the code that fills it misses the reviewer's own
  checklist. The reviewer session of the site documents fixes that
  source, and checks arabic-brand-sheet and website-copy against their
  reviewers' checklists before any paid run. A second review needs a
  lift entry for measurement-plan version 2. The page guard is joined up
  to 1c1ad1c51; join 7666a6b8a (claude/w-review-site-docs) next.
- Home page first screen ACCEPTED by the lead at 77161e7f3 (it matches
  the picked picture; shown to the owner). The sections below it were
  sent back (flat stacks). W-SITE-BUILD keeps the home page; the other
  six pages are W-SITE-PAGES (session_01VEtrwk7DZEPeKM8K2biM49,
  claude/w-site-pages).
- Joined at 4b5da48ca: page guard and firstScreen, card path 1 to 4 with
  its review, the app's card path and director sign-off (review of the
  sign-off still running), lead/fix-review-1, w-accept-reopen.
- Full tools suite on f42d8b0f5: 45 red. The card path ones are green
  since; video and caption files fail on tools this machine lacks (to be
  proven in CI); six real ones are W-CARDS-4's (claude/w-suite-6).
  Type check: 143 of 143 packages after a test fix.
- ledger-map stays RED for 4qh (two-day cap): W-DEBT-A
  (session_01VEtrwje1S3WWQecWDzH2vf) has it built, 6452fb2ac, and closes
  three holes the lead found. W-DEBT-B
  (session_01VEtrwmk9pr1C9zyuEixfXp) has the other open rules.
- W-CARDS-APP proves a client order can walk from the concept to the
  build with nobody present (stand-ins, PostgreSQL).
- Real documents signed today: measurement-plan 2 (00:36Z) and
  website-brief 3 (01:06Z, waits for the owner's one approval of all
  four). Next: arabic-brand-sheet, then website-copy (both lifts filed).
- The Arabic checkers must run on the machine that makes Arabic:
  `bash tools/arabic-tools-setup.sh` (10 to 20 minutes), then export
  ARABIC_TOOLS_PYTHON and CAMELTOOLS_DATA as it prints. The production
  image lacks them: W-DEBT-B is adding them (would have stopped every
  live Arabic order).
- Accepted looks: home first screen, Insurance Brokers page, Marketing
  page opening. Site words in all shots are stand-ins.
- For the owner at launch: the judging hold (4oj) stops every CLIENT
  order at the concept sign-off and again at visuals, design, motion.
- arabic-brand-sheet 2 SIGNED 01:36Z (66 seconds, USD 0.86). The gate's
  bilingual check had forced a rewrite of quoted terms; fixed ca38a4d60.
- build-match reviewed and joined (4qh closed): ledger-map all green.
- SOCIAL TEST (4yu, beside the website): four pieces for MubinFlow -
  Marketing, goal brand awareness, one at a time, no publishing now.
  W-SOCIAL-TEST session_01VEtrwmMfUhQzBdb84LAviy prepares it on
  stand-ins. The real run needs the owner's lift of the judging hold for
  that order (asked 02:05Z).
- website-brief 4: its lift is filed; needs the two hostSettings rows in
  the order (4xg, 4xh; asked 02:05Z).
- New: W-REVIEW-2 session_01VEtrwkezFK5bCCL3KTeWtd (w-debt-b c1539d1bd,
  w-debt-a cf280757), W-FULL-SUITE session_01VEtrwkforyZXPnHkEopBwB.
- Joined since: w-cards-app (1d54230a6), w-suite-6 d530ea822, site docs
  5a815f294, 5130684bb.
- 4yv: the owner said yes to both (host settings, social order review).
  website-brief 4 signed by our agents (USD 0.86). website-copy 1 made
  and past the Arabic gate, RETURNED by the creative director (points in
  the store). W-SITE-DOCS makes the return reach the writer, and adds
  the form's product choice, FAQ, Home sections and free checks. Then:
  review, a lift for version 2 (4yq), run it, the owner's one approval.
- At 02:39Z the owner wrote "Leave the order as is" to W-SITE-DOCS. The
  two host settings were already on the order; asked whether they stay
  and whether the social links go on. No hand edit until answered.
- Joined branches wait: claude/w-review-debt (merges the hand-edit stamp
  first), claude/w-review-cards-4 11d0e9b78 (seven pages, accepted;
  design fixes and the client-only approval rule to follow),
  claude/w-suite-6 c4f195338 and claude/w-social-test.
- Rulings: form mail by Cloudflare, not Mailgun; no visitor address on
  a click; a deleted request must be gone (D1 Time Travel).
- Rehearsal of all four documents on a copy of the real order signs end
  to end (02:09Z). Joined: ae22fc9f7 (contactForm, legalChanges),
  fe249758f and 1a74744cf (debt reviews). W-DEBT-B archived; W-IMAGE
  session_01VEtrwnGKJ3cbK9fmhKe4vp takes the image smoke run.
- Social test: 7 faults that would give a generic result (carousel was
  one picture, no shared idea, no script approval); W-SOCIAL-TEST fixes.
- (done) website-copy waited for: W-REVIEW site docs (the gate's writer
  judged on its lines only; free engine check first) and W-SITE-DOCS
  (contactForm, legal texts naming payslips, host settings fact; brief 4
  is remade after that).
- In review: w-cards-app 3ece35079, w-debt-a e7d4bea8, w-debt-b 41d3614b.
  Before a deploy: `app` now also runs the queue worker (memory on the
  512 MB staging: MARKETING_WORKER=off or a worker service).
- ALREADY ANSWERED by the owner, never ask again: the Start address
  (4xh: setting SITE_APP_URL, Render service mubinflow-marketing-staging
  today) and the contact inbox (4xg: setting SITE_FORM_INBOX, the value
  is in no container now: needed on the host at go-live). Brief 3 says
  "not given": W-SITE-DOCS corrects the source, then make brief 4.
- Still the owner's: English as default language; who approves the
  final preview (4xe and 4xj say the owner reviews live).
- NEXT: the documents above (each `make`), the client's approval,
  the Arabic headline gate (it runs inside website-visuals), design and
  build. The client-app address for Marketing's Start is still open.
- Reviews of this order are lifted one entry at a time (4yq): versions
  31 to 33 of the concept and 1 and 2 of website-brief are spent.
  Open: measurement-plan/account-manager, arabic-brand-sheet and
  website-copy/creative-director, all version 1. website-brief needs one
  for version 3.
- Joined and pushed with this file: cards 1 to 4 with their reviews,
  own-site-3, site documents and legal pages up to e2f63ce59, one
  client approval of three documents, client timeline, marketing
  screens, the app's agents on 5.6 (4yr) with its finished review.
- Running, none may do a paid run or open a PR: W-SITE-BUILD
  (session_01VEtrwm2YnYEWDq7cRQXT7w, the whole site: 7 pages, two
  languages, 3D and motion), W-CARDS-APP
  (session_01VEtrwmCHBJoFaEo3iihADS, the card path in the live app)
  with reviewer session_01VEtrwjGDkccmKPW8V2eB6k, W-CARDS-4
  (session_01VEtrwmJfufpDQ6ZGNan3Rf, last rule gaps),
  W-SITE-DOCS (session_01VEtrwmQAnx3XvMYC2sBxoC, the source fix).
- Joined after its review: the client's approval page. Owed: one live
  run of a client's change request reaching the maker (4kg).
- Known red checks, each with an owner: option-keep (the shown set of
  cards is not kept with the pick, W-CARDS-4), pre-make 4tr (the
  rehearsal's test kit sits in the paid command, W-CARDS-4).
- Owner's answer (4yt): the model-call trace check stays as it is; the
  five parts that make no model call stay reopened.
- Acceptance: 35 open records, 4 done, 15 not done, 16 reopened
  (claude/w-accept-reopen; never cherry-pick its removed gate patch).
- Spend recorded 21 December: about USD 311, the own site about 119.
- Full tools run at 6e6f50c7e: 6,418 of 6,461 pass; what stays red is
  mostly machine tools absent here (ffmpeg prores/webm, pysubs2,
  opencv, OTIO, hunspell). PR #66 merges when suite and check are green.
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
