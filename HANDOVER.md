# Handover

## START HERE (lead, 20 December 2026: new account)

Updated: 2026-12-21T01:22Z

Rule 4uw: the lead pushes this file at least every 30 minutes while
work runs. Live state is in "Running now" below. Rule 4ux: when load
average >= cores, a new unit runs as a cloud sub-session.

The owner moved to this account after the old one hit its weekly limit.
Integration branch is now `claude/magical-wright-yhgtbn` (it holds all
of `claude/keen-hawking-l3f8cw`). Older state is in
`docs/history/handover-archive.md`.

- 01:22: 20 branches merged at d8c0ae655 (17 capc web effects,
  Arabic held-2 with 30 groups gated, seat-film: films judged by the
  written description, R2B-stage: 19 of 54 web blocks placeable).
  Finished sessions archived. Open: review-arabic-gate test 9
  (FIX-GREEN-2 item 6). Queued: capc-wire after bg-retro and
  gallery-fx; then R6 rows, then judging, then the Fable sessions.
- 19:56: merged W-LAUNCH-SEO, FIX-ISSUER, rv-k-chain, W-ARABIC-GATE's
  dictionary commit (CI's red came from the system ar.aff, now
  vendored). Making pause lifted (4vp); judging lifted for scope
  arabic-gate (4vr, USD 15); Arabic tools tier (4vq). Running:
  W-DOOR-SPLIT, FIX-LOGO-LAUNCH, W-WIRE-ADS, W-ARABIC-GATE,
  FIX-SEO-LAUNCH, W-OWN-SITE-3, FIX-EXAM-2, FIX-GREEN,
  W-LAUNCH-WEBSITE. Queued: W-WIRE-SITE after W-LAUNCH-WEBSITE.
- 19:30: Supabase project mubinflow-marketing (ref ewzgdmdjphatidwnmdna,
  eu-central-1, free; Pro at launch) is sign-in and database (4vn).
  Trade licence in git-ignored lab/private/owner (4vl, 4vm). Running
  now also: W-DOOR-SPLIT (per-service rule cards, A/B), FIX-LOGO-LAUNCH.
  After W-DOOR-SPLIT is proven: one Fable session audits the knowledge
  and writes an upgrade plan (4vn).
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
- Merged 16:40: fix-pack-text (audit check 3: 112 to 3; the 3 left
  are boundary lines, allow-list unit fix-allow-06 running),
  gu-social-form, gu-ads-x-pinterest, gu-soc-guard. Audit checks
  1, 2, 4, 5, 6 and 7 at 0. Row edits queued in
  docs/briefs/attachments/gap-row-edits.md.
- Merged 16:50: gu-ads-tiktok, gu-brief-chat, gu-profile-study,
  gu-ads-snap-linkedin, fix-allow-06 (audit check 3 now 0: all
  checks 1 to 7 at 0). Owner lifted review and judge for pool exams
  only (4va); maker, reviewer and judge share one pool (4vc); caching
  guarded (4vb).
- Merged 16:55: w-ci-green, gu-ads-form, fix-rows-1 (gaps 47 to 37
  open), fix-integ-1. check:a red only on 2 ui-bans in
  start/social/page.tsx (gu-soc-wire fixes); PR #66 quick red on
  the same. pool-map-3b passes.
- Merged 17:15: gu-soc-wire (host 203 pass, journey 79 pass),
  fix-search-chat. 4vd: up to 30 workers, every code unit gets an
  independent review (docs/briefs/w-review.md). Open rows: 21 owner
  (4sm hold), 15 ads build (chain), 1 knowledge.
- Merged 17:25: fix-cuts (every owner rule reaches every service;
  10 boundary ids carried), fix-reach (every expected file reaches its
  service), w-cache-guard (cache:static in check, live share 92.9%),
  gu-ads-machine, gu-soc-wire ui fix, w-rules-30 (4vd in CLAUDE.md).
  POOL AUDIT: checks 1-7 at 0 on all six services. Baseline written
  (org/pool-baseline.json); from now knowledge enters only by ingest.
- Merged 17:50: fix-splits (big files split; pinterest-ads platform
  id; one month maths), w-review-snap-linkedin (4 bugs fixed: same-key
  race, non-AED account, doubled audience, 5xx as final), gu-ads-
  accounts (CAM-17), fix-seat-hooks (seat calls skip plugin hooks via
  --setting-sources local: about 3,000 tokens a call saved, cache read
  intact). Lead re-ran: connectors x/pinterest/tiktok/snapchat/
  linkedin/zernio, host-prod 209, marketing 2846, signup 89, worker-
  service 248, tools 94+42, all pass.
- Merged 18:10: gu-ads-meta (CAM-08), gu-ads-preview (CAM-10, 12),
  gu-ads-run (CAM-19, 20, 22), gu-ads-replies (CAM-21), w-live-harness
  (tools/live-run.mjs for the 21 owner rows, about USD 3.82 a full
  run), w-exam-lift (review and judge open for pool exams only, 4va;
  same prefix hash proven), w-review-orders-billing (4 bugs fixed),
  w-rival-plan (docs/plan/rival-units.md: 400 rows = 37 met, 2 in
  flight, 271 owner-held, 90 to build in 30 units). Lead re-ran:
  worker-service 308, host-prod 225, contract 3748, all pass.
  First live exam (social-campaigns): 7 of 10 pass, mean 86: FAIL.
  Causes being fixed: cam-10 and cam-07 tripped a copy rule, cam-08
  missed a checklist; a judge mismatch only cost 10 marks (FIX-EXAM
  makes it a fail, 4vc).
  Rulings 18:10: 4tr leaves tool, component and library code free (no
  visual is made or judged); listening and crisis sit in the ads
  service (4uo); rival branches are claude/gu-rv-* (edit guard).
- Merged 18:05: w-review-social-host (6 bugs), fix-once (8 ledgers),
  w-review-signup-intake (7 bugs), fix-rows-2 (workflow open 36; rival
  open 363), fix-ads-guard (AED, doubled audience, 5xx, ACTIVE paused;
  LinkedIn UAE geo only), ledger maps 4va-4ve. Connectors and signup
  re-run by the lead: all pass.
- Owner 18:08: social package prices AED 5,000 and 8,000 (4vf, the
  only lift of 4ro); approvals researched before any application
  (4vg). Started: FIX-SOCIAL-PRICES, W-APPROVALS, FIX-FOLLOWUPS-1,
  W-REVIEW ads-units, rv-mockup-video, W-FABLE-REVIEW (Fable, 4ve;
  report to lab/private only).
- Merged 18:20 (lead re-tests running, t5): rv-site-booking,
  rv-finish-editor, rv-site-shop, rv-seo-walk, rv-site-blog,
  rv-site-proof, rv-view-index, rv-scene-chat, rv-svg3d,
  rv-site-forms, rv-ads-commerce, rv-ads-preflight, w-review-ads-host
  (7 bugs fixed). Lockfile regenerated. Their rival rows are not yet
  flipped in org/rival-gaps (one rows worker later).
- Found 18:15: host-prod social-ports 2 fails (8 vs 12 pieces) ->
  FIX-SOCIAL-COUNT; CI quick red because ingest-check flags every
  LEDGER append -> FIX-LEDGER-GATE.
- W-FABLE-REVIEW done (summary in lab/private, git-ignored). Acted on:
  FIX-EXAM extended (dry never PASS, reviewer verdict gates, mode
  line); W-COST-TRUTH (service and cache on every spend line, door
  size ceiling). Next from it: study cards with a fixed head (via the
  ingest lane, after the rv-k units), card selection, loop v2 (three
  candidates, two-part review, verify, round cap), results page,
  winners as cards, lead path, account health, Arabic written from
  the brief. Owner asked 18:25: lift judging for a lean-door A/B;
  social content first to a paying client.
- Follow-ups queued after gu-ads-wire: search-doors `revise` port
  (client words never reach a revised SEO set), search-start sells
  monthly=false, no month-2 start path; ads start port returns void;
  catalogue plus main campaign can reach 150 per cent of a row (use
  rowLeft); `why` query text shown raw on start/ads; transactional
  mail for site-forms; exports for scene-chat, extrude, index-views.
- 19:10 owner terms (LEDGER 4vi): launch every service but
  ugc-photo-video; prices and the Opus review set by the owner at
  launch; pictures resume, first case study is our own website
  (order mubinflow-ae-site); Arabic checked by a tool, never a person;
  Zernio is the owner's; deploy to the existing domain once the site
  upgrade, the app and the visuals are done.
- Merged 19:00: fix-ads-access, fix-web-tests, w-deploy-ready,
  w-review-ads-units, rv-k-site-story, fix-ledger-gate, fix-exam,
  w-launch-social, fix-followups-1, fix-social-prices. Red now:
  worker-service ads-preflight order-step test; pnpm -r typecheck
  (connect-snapchat review-clock, host-prod ads-accounts test);
  no-mark-paid; npm run check (spend lines) -> FIX-GREEN.
- Deploy blockers (W-DEPLOY-READY, docs/plan/deploy-runbook.md):
  sign-up mail provider, Supabase sign-in keys, Postgres, object store,
  Stripe keys and webhook, the invoice issuer's real details, model
  key at go-live (4us). Owner decisions.
- 2026-12-20T20:08Z: merged W-LAUNCH-WEBSITE (walk passes; breaks WL-1..15
  to W-WIRE-SITE, running) and W-WIRE-ADS (9 items; open: ads Arabic
  gate, listen/commerce doors, instant-form picture hash). Invoice
  design held until the pool is done (4vt). Upfluence read: ideas for
  after launch (creator match, per-creator sales, result cards).
- 2026-12-20T20:19Z: merged FIX-LOGO-LAUNCH (supplierOf in signup, no tax
  number anywhere) and FIX-SEO-LAUNCH (pages to write, Search Console
  report, renewals). Lead re-ran: signup 105, host-prod 306 (3 old
  review-ads-wire), worker-service 483 (1 old ads-preflight; both
  FIX-GREEN's), journeys logo/seo/website-launch/ads-launch 22 pass,
  arabic 0 findings. Started W-SITE-BLOCKS. W-OWN-SITE-3 adds a flow
  `stand-in` command for own-site orders (4lm).
- 2026-12-20T20:32Z NIGHT PLAN (owner asleep; 4vv, 4vw, 4vx):
  1. Running: W-DOOR-SPLIT, FIX-EXAM-2, FIX-GREEN, W-ARABIC-GATE,
     W-WIRE-SITE, W-SITE-BLOCKS; units rv-ads-dashboard, rv-ads-roi,
     rv-combo-order, rv-model-upload, rv-sched-labels, rv-timing
     (brief w-rv-unit.md); ROWS website, social-content,
     social-campaigns, logo, workflow-gaps (brief w-rows-close.md).
  2. When all are merged and checks green: lift the judging hold
     (4vx, no cap; report spend each check), then judged units for
     the rows held by 4sm (senior-bar seats, live judged runs).
  3. Then a Fable session on the pool (4vn) and a Fable audit of the
     whole code (4vw), no cap; workers apply its findings.
  4. Held: own site (4vv), invoice design (4vt); prices (4ro) and
     live ad accounts (4uo) wait for the owner.
  Stamp this file every 30 min (4uw).
- Running now (19:10), cloud: FIX-GREEN, FIX-SOCIAL-LAUNCH (SOC-L2..L5,
  L3 blocks every paid post), FIX-ADS-DECISIONS (review items a-h),
  FIX-EXAM-2 (trap matcher, service ids, six real sits), W-OWN-SITE-3
  (capture fix, concept previews judged, cap USD 30), W-ARABIC-CHECK,
  FIX-ROWS-3, RV-K-CHAIN (site-commerce, seo-fix, roi in one lane),
  W-LAUNCH-WEBSITE, -LOGO, -SEO, -ADS, W-REVIEW ads-wire, W-DOOR-AB,
  W-COST-TRUTH.
  Merged 19:15: w-cost-truth, fix-rows-3 (workflow open 36 to 25,
  rival 49 rows closed). Queued wiring unit once FIX-ADS-DECISIONS and
  W-REVIEW ads-wire land: register preflightMaker, adsCommerceJobs,
  ads-listen, ads-crisis; rv-site-wire (forms, shop, booking, blog on
  a built site); search revise port and monthly; scene chat route;
  update tests/journeys/front-walk-machines.test.ts 110-121.
  Next: W-REVIEW of signup/social billing after FIX-SOCIAL-LAUNCH;
  study cards (U5), card select (U7), loop v2 (U8) after W-DOOR-AB.
  16:20: the lead-edit guard (4bw) wrongly blocked claude/gu-* and
  claude/fix-* workers; widened in 475bc1fa8, workers told to merge
  it. FIX-4FQ closed with no change (the flag was stale).
  16:25: gu-story-reuse and gu-monthly-billing on the integration
  branch (lead re-ran their tests: 24, 89, 5 pass); their row edits
  wait in `docs/briefs/attachments/gap-row-edits.md`. gu-ads-google
  in too (110 tests pass).
- 16:27 FIX-CUTS (cloud, `claude/fix-cuts`): the exam check found
  FIX-MAP's digest cuts drop owner rules (4qq, 4un) from the website
  copy; rules now default to every service, cuts only by a reviewed
  `org/pool-rule-scope.json`. Lead's tests at 16:25: 216 pass, 2
  fail (that exam check; gen-models, owned by W-CI-GREEN).
- Audit at 16:18 on 2df5af34d: checks 1, 2, 4, 5, 6, 7 at 0; check 3
  at 112 (FIX-PACK-TEXT). FIX-GEN-PRICE in (check 4 1982 to 0,
  higgsfield pack deleted per its brief; stale `skills/higgsfield`
  rows remain in `org/knowledge-map.json`, to clear).
  On the integration branch at 16:08: FIX-MAP (checks 2 and 7 to 0,
  check 3 2872 to 112; A/B inconclusive within noise, the exam is the
  quality gate), W-INGEST (`pool.mjs ingest`, `ingest-check`;
  baseline taken when the audit is 0), W-POOL-EXAM (60 cases,
  `pool-exam.mjs sit|check|reach`; Opus review held by 4ua),
  W-SPEND-LOG (`spend/`, `tools/spend.mjs report`), W-RULES-20,
  W-FRESH. Earlier: W-PAUD, W-CONTRA, W-STUDY, W-PAUDIT, W-MERGE-SOC,
  FIX-SCOPE-TEXT, W-CACHE, W-LEAN, W-TIDY.
- Owner decision open: lift the review and judge hold for the pool
  exams only (asked 15:58).
- If this account stops: in a new session, fetch the five branches
  above, review each against its brief, merge what passes, re-run the
  audit; a branch with no push means re-run that brief.
- Draft PR #66 (integration to main): quick red on da9f34045 with
  19 fails (rules register regenerated by the lead; the rest is
  W-CI-GREEN). At 15:53 commits exist on fix-map (local, unpushed),
  fix-gen-price and w-spend-log; w-ingest and w-pool-exam have work
  in their worktrees.
- fal: key saved on this account's Default environment; the owner
  upgraded the fal plan at 15:20 (balance restored). No fal call is
  made until picture work resumes (4tr); W-SPEND-LOG records each one.
- Not on GitHub from the old account: three pool-exam sessions
  (web, shared, logo) pushed nothing; they re-run at stage 5.

Night state 2026-12-21T00:47Z. Merged since 00:27: FIX-COUNCIL-SPEED
(pool map cached per process: an ask's prep 7.6 s -> 45 ms, prefix
bytes unchanged; runner run-record usage fix, so real runs finish),
FIX-FOLLOWUPS-4 (Rive timelines and memory, HLS levels, track-pin
label), guard widened to claude/cap-* and claude/rows-* (cap-web-c was
blocked). Lead ruling: council seats get the door knowledge in the
system prompt (cached), not paged by artifact_read (seats read 6 of
24 pages or ran out of turns); FIX-COUNCIL-PAGES applies it. New:
FIX-FOLLOWUPS-5 (spend-writing tests, runner timing, ui-bans hang,
_bridge map test, ffprobe paths). Running also: R2, FIX-STUDIO-
RENDERED, FIX-ARABIC-HELD-2, FIX-SEAT-SEES, FIX-INTEG-2, cap-web-c.

Night state 2026-12-21T00:27Z. Merged since 00:01: review
cap-batch6, FIX-FOLLOWUPS-3A and 3B, R1 W-REACH-WEB-CATALOGUE (54 web
blocks reach the website pool via skills/web-blocks), and the 80 MB of
stray wheel files removed (`*.whl` ignored). Found: real runs break on
a strict usage schema (cacheWriteTokens); FIX-COUNCIL-SPEED fixes it
with a failing-first test. Running: R2 W-REACH-WEB-ASSEMBLE,
FIX-FOLLOWUPS-4, FIX-COUNCIL-SPEED, FIX-STUDIO-RENDERED,
FIX-ARABIC-HELD-2, FIX-SEAT-SEES, FIX-INTEG-2, cap-web-c map
(unblocked). Next: R4 after R2, R6 after R4, then judging (4vx), then
Fable pool, then Fable audit.

Night state 2026-12-21T00:01Z. Merged since 23:38: FIX-POOL-GENERATED (generated
catalogues recorded by `npm run gen`; ingest-check green), reviews
cap-batch4 and cap-batch5 (12 bugs fixed), FIX-FOLLOWUPS-2 (13 items),
FIX-EXAM-3 (4 of 6 services pass a sit; reviewer told to fail only on
broken rules, accepted by the lead; revision-rounds audit is check 10
beside door scope 9), R3 W-REACH-SOCIAL-VIDEO (a live social order
rendered two reels at 1080x1920), FIX-STUDIO-FAMILIES-N (20 families).
Pool audit: every service at 0 except check 5 (2 call paths), owned by
FIX-STUDIO-RENDERED. Arabic seat re-run held all four groups again:
FIX-ARABIC-HELD-2 runs on claude/w-arabic-seat-2. New units:
FIX-SEAT-SEES (reviewers and judges see pixels), FIX-STUDIO-RENDERED,
FIX-COUNCIL-SPEED (a council call spends ~11 s before the model),
FIX-FOLLOWUPS-3A/3B, review cap-batch6. Running also: R1, FIX-INTEG-2,
cap-web-c map. Briefs ready: w-rows-reach (R6), w-fable-pool,
w-fable-audit.

Night state 2026-12-20T23:38Z. Merged since 22:56: review cap-social
(15 bugs fixed), FIX-ARABIC-HELD (tools tier clean for search, social,
ads-order, schedule-order; the lead re-runs their seat tier next),
cm-vb-track (track-pin family; FIX-STUDIO-FAMILIES-N registers it),
review cap-batch3 (fixes in scene-sequence, embed-targets, loop-check,
geo-motion). Typecheck across the workspace: no errors. Suites:
video-tools 56, scene-sequence 47, embed-targets 48, social-templates
148, social-chain 51, worker-service 532. Known red in tools tests:
arabic-bypass (FIX-INTEG-2 classifies the files). Running: R1
web-catalogue, R3 social-video, FIX-STUDIO-FAMILIES-N,
FIX-POOL-GENERATED, FIX-INTEG-2, FIX-EXAM-3, FIX-FOLLOWUPS-2, reviews
batch4 and batch5, cap-web-c map. Queue: R2 after R1, R4 after R1-R3,
R6 rows, follow-ups-3, judging (4vx), Fable pool, Fable code audit.

Night state 2026-12-20T22:56Z. Merged since 22:41: cm-b-strands, ar,
cap-shader-author, scene-events, scene-sequence, embed-targets,
cm-vb-stylise, geo-motion, loop-check, liquid, particles, 3d-path,
fx-joins, data-batch, puppet, physics2d (rapier2d-compat 0.21.0 added
by the worker on the lead's ruling), alpha-out, lottie-out,
dialogue-shot (USD 0.65 fal), cm-b-hls, cm-b-alpha, review cap-video
(8 fixes), w-arabic-gate (seat tier done: 26 groups gated; search,
social, ads-order, schedule-order held, FIX-ARABIC-HELD clears them,
then the lead re-runs the seat tier for those four). Suites after
merge: site-runtime 597, media-gen 572, video-tools 55, shader-library
361, scene-sequence 38, embed-targets 44, studio 1076 with one known
red (families folder list: FIX-STUDIO-FAMILIES, then
FIX-STUDIO-FAMILIES-N registers stylise, geo, particles, joins-fx,
puppet, physics2d and the rest). Running: va-cat-flags, cm-b-know,
review cap-batch3, rive-play, lottie-in, track, diagram, FIX-INTEG-1,
FIX-EXAM-3, FIX-FOLLOWUPS-2, review cap-social, cap-web-c map.
Next, the reach step (4vy): packages are built but no order path
imports web-a packages yet; one reach unit per group wires them into
the maker's path and its knowledge, then rows close with that proof.

Night state 2026-12-20T22:29Z. Merged 20 units: review-combo-arabic (7 bugs
fixed), cm-vb-path-morph, cm-vb-bar-race, cm-vb-writeon, cm-b-fluid,
clip, ktx2, atmos, loader, msdf, cap-ui-motion, ui-micro, video-fx,
effects-stylise, particle-form, text-presets, sdf-solids,
depth-relight, va-speech-shot, fix-proof-paths. Lockfile re-resolved.
Known red: media-gen test types (fix-va-speech-type), studio
families test (fix-studio-families registers path-morph, data-race,
write-on), arabic-bypass list (FIX-INTEG-1). Started 17: cap-cloth-
layer, env-scenes, mockup-screen, scene-variables, scene-events,
scene-sequence, shader-author, embed-targets; cm-b-explode, strands,
portal, shatter, screen, audio, keys, alpha, hls. Still queued:
cm-b-ar, cm-b-wire, cm-b-know; video-b fx-joins onward; web-c units.
Open notes: toktx not in the runner image (cm-b-ktx2); hero3d does
not pass basisPath; sdf-solids not in library-mcp.

Night state 22:18Z. Merged: w-cap-intake (all six groups' rows are
in the gap lists: social-content 45 capability rows, website 41),
cap-layer-stack, cm-vb-3d-glb, review wire-green (8 bugs fixed),
w-door-split. Door split (4vn) A/B done by the lead: B won 3 of 6, so
the rule (4 of 6) is not met and active stays false. B lost on rules the
split door dropped (bilingual hooks, 4ul). Hand that to the Fable pool
session. Every new LEDGER id needs an entry in org/ledger-scope.json, or
tools/ledger-scope.test.mjs fails. Arabic seat tier: lead runs
/tmp/claude-0/s/010914413934/scratchpad/ag-drive.sh in the worktree
wt-ag (branch claude/w-arabic-gate, pushes per group). It needs
LanguageTool on :8081 (/opt/arabic-tools); merge the branch when done.
FIX-PROOF-PATHS is built: its live voice and picture proofs wait for the
hold to lift (4vx: once all builds are merged and green). Started:
cap-fx-blur-lens, cap-fx-distort, cm-vb-3d-type, FIX-FOLLOWUPS-2 (13
items from reports) and reviews cap-web, cap-social, cap-video (brief
docs/briefs/w-review-cap.md).

Night state 21:53Z (30 sessions running). Merged since 21:25:
cm-b-post, cap-shader-extra, cm-ss-loop, cm-ss-trend, cm-ss-families,
cm-ss-runs; tests green except FIX-INTEG-1's known reds (host-prod
ads-doors event, 12 adsFigures names, arabic-bypass x1). Started:
FIX-PROOF-PATHS (fal voice route + sanctioned plan-call path for
picture proofs), FIX-EXAM-3 (judge off checkRoles, revision-round
conflict, maker misses, re-sit), and 19 units: cap-effects-stylise,
cap-video-fx, cap-depth-relight, cap-sdf-solids, cap-particle-form,
cap-ui-micro, cap-ui-motion, cap-text-presets, cm-b-ktx2, msdf, clip,
atmos, fluid, loader, cm-vb-bar-race, path-morph, text-warp, writeon,
va-speech-shot. Workers refuse paid runs relayed by the lead: LEDGER
4vx now quotes the owner's "No cap" (judging and Fable) so they can
check it; if still refused, the lead runs the paid step. Skipped:
cap-figma-assets (4ti, no Figma; row made an exception).

Unit queue 21:25Z (brief docs/briefs/w-cap-unit.md, branch
claude/w-<unit>, at most 30 sessions running). Started: cm-ss-* x9,
va-* x7 (not va-speech-shot), cap-layer-stack, cap-shader-extra,
cm-b-post, cm-vb-3d-glb. Waiting:
- web-a (docs/plan/cap-map/web-a.md): cap-fx-blur-lens and
  cap-fx-distort after cap-layer-stack; cap-effects-stylise,
  cap-video-fx, cap-depth-relight, cap-sdf-solids, cap-cloth-layer,
  cap-particle-form, cap-env-scenes, cap-ui-micro, cap-ui-motion,
  cap-mockup-screen, cap-figma-assets, cap-text-presets,
  cap-scene-variables, cap-scene-events, cap-scene-sequence,
  cap-shader-author, cap-embed-targets.
- web-b (web-b.md): cm-b-ktx2, msdf, clip, explode, atmos, fluid,
  strands, portal, shatter, screen, loader, audio, keys, alpha, hls,
  ar; then cm-b-wire (last) and cm-b-know.
- video-b (video-b-units.md): cm-vb-3d-type then 3d-path (after
  3d-glb, same schema.ts); bar-race, path-morph, text-warp, writeon,
  fx-joins, stylise, particles, liquid, geo-motion, data-batch,
  puppet, physics2d, diagram, track, alpha-out, loop-check, lottie-in,
  lottie-out, rive-play, dialogue-shot.
- va-speech-shot after va-char-voice.
- A naming check: packages/image-effects/src/looks.json names may
  echo a rival's texture names (web-a report); rename to our own.

Night state 21:15Z. Merged: fix-green, w-wire-site, rows-workflow-gaps
(3 rows), rv-ads-dashboard, rv-timing, cap maps social-static and
video-a, w-arabic-gate (17 groups gated). Known red on the branch:
host-prod test typecheck (paid() event) and 12 ar.json adsFigures
names: FIX-INTEG-1 owns them, plus WL-17 (lead ruling: page-level SEO
and GEO gates at build, site-level at delivery) and full-suite runs.
Running: 4 cap maps (web-a, web-b, web-c, video-b; branch prefix now
claude/w-cap-), W-CAP-INTAKE (pending rows into gap lists), 16
cap units (cm-ss-* x9, va-* x7; va-speech-shot waits on
va-char-voice), W-DOOR-SPLIT (s03, cap USD 17), W-ARABIC-GATE (cap USD
45; guides, search, logo, social, campaigns), FIX-EXAM-2,
rv-combo-order, three reviews. Spend caps raised under 4vx "No cap".
Owner morning list: video-a T06/T25/T26 need models outside 4pa/4pc;
14 human-call and 16 by-design rows; ads-conversions has no writer.

Merged 20:50Z: rows-social-campaigns (8 rows closed), rv-sched-labels,
w-site-blocks, rv-model-upload, rv-ads-roi. Reviews running:
claude/w-review-blocks-labels, claude/w-review-model-roi. W-ARABIC-GATE
also gates client:social and the campaigns order texts (14+14 rows).
Owner list: 14 social-campaigns human-call rows and 16 logo by-design
rows need an owner ruling or a new exception kind.

### Capability maps (LEDGER 4vy), launched 20:37Z
Six W-CAP-MAP sessions (brief docs/briefs/w-cap-map.md), branches
claude/cap-{web-a,web-b,web-c,video-a,video-b,social-static}. Each
maps rival techniques, marks ours or MISSING, and specs build units.
Next: merge their pending rows, fan out the build units, and only
when all are merged and green lift judging (4vx). ROWS website and
ROWS logo are archived (no change; logo by-design rows go to owner).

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
