# Handover

## START HERE (lead, 20 December 2026: new account)

Updated: 2026-12-21T07:28Z

Rule 4uw: the lead pushes this file at least every 30 minutes while
work runs. Live state is in "Running now" below. Rule 4ux: when load
average >= cores, a new unit runs as a cloud sub-session.

The owner moved to this account after the old one hit its weekly limit.
Integration branch is now `claude/magical-wright-yhgtbn` (it holds all
of `claude/keen-hawking-l3f8cw`). Older state is in
`docs/history/handover-archive.md`.

- 08:00: merged logo packaging, naming (stand-in naming agent only;
  intake questions and a real NamingAgent still to wire), seo-weekly,
  mockup-still, image-look, card-fix (111 -> 41 clauses; rest blocked
  by the 15000-byte digest, decision pending). m1.sh now fetches and
  refuses a missing ref (two silent non-merges caught). Website door
  102,664 tokens over its 102,385 ceiling after the new blocks: the
  FIX-SUITE-3 web-blocks shortening should bring it under; no raise.
  Owner: 4wi 60 s reels (worker parity-film-long), 4wj 500 MB client
  media (worker fix-large-media). 26 running.
- 07:42: merged logo-signage, parity-video (video-a.md, video-b.md;
  ProRes alpha built), fix-suite-3 (17 of 19; it continues on: web
  blocks segment shortened at source with a line-length test, sectors
  for 59 rival entries, 5 more failures; graded run of social-design
  waits for green, lead). Found: host-prod and tools/lib/logo-kit.mjs
  build logo kits with buildKit, so no order gets kit extras; worker
  parity-logo-kit-wire fixes it. Film chain split in two workers
  (film-a: grammar, refs, extend; film-b: takes, finish, record;
  append-only in shared GF files). Owner asked: client file door
  (f-restyle, pu-file-door) and longer films (f-long, spend). Full
  suite re-run in background (scratchpad full-0745.txt).
- 07:33: parity-web-a merged (docs/plan/parity/web-a.md; 2 units
  built and closed: video-fx-extra, particle-path). Six more workers:
  chain C (scene-bind then shader-pointer), stack-layers, and chain D
  in parallel (image-look, mockup-still, mark-3d, relight-order; they
  append to web-bake-blocks.mjs and web-notes.mjs, resolve at merge).
  Chain E (cursor, fx, scroll blocks) starts after D merges. 24 running.
- 07:30: parity-static audit merged (docs/plan/parity/social-static.md,
  other-services.md; 13 open rows). Social static: no build gap. Ten
  build workers started (branches claude/gap-parity-*): geo-files,
  logo-mockups, logo-packaging, logo-signage, logo-naming, seo-themes,
  seo-weekly, seo-placements, ads-forecast, seo-checks (S19-S21).
  Logo units each add one line to brand-kit kit-extra.ts: resolve at
  merge. Not started (owner calls): wallet pass, live shopping, PR,
  follower growth, live AI-engine asks, interiors scope. 19 running.
- 07:28: integration at ca2e00eca. Merged and accepted 13 more
  (records in org/acceptance): fix-studio-rendered (554 rendered tests
  pass with MARKETING_STUDIO_CHROMIUM set and `pnpm --filter
  @payroll/marketing-studio assets`), fix-ui-bans-orders (0 breaches,
  no exemptions; runtimes ship no three.js shape classes),
  gap-lib-pick (concept names element, style and look families),
  w-pool-checks (audit checks 11 card fidelity, 12 superseded rules,
  token-true check 8). Pool audit --full: all PASS but check 5 (2
  items, FIX-SUITE-3). Lead merge fix: duplicate client-group keys.
  Running (12): FIX-SUITE-3, W-CARD-FIX (71 cards drop 111 clauses),
  parity-web-a, parity-web-bc, parity-video, parity-static (brief
  docs/briefs/w-parity-audit.md: re-verify the cap maps, track and
  build what is truly missing), W-CAPTIONS, W-REFRAME,
  W-CINETIC-ADOPT, W-BLENDER-ADOPT. Merge tree: worktree
  scratchpad/wt-int; scripts m1.sh, mres.py, jmerge.py (3-way JSON).
- 07:02: integration at 603ea768c. Merged and accepted gap-lib-3d,
  gap-depth-relight, gap-cursors, gap-ban-fit-a (org/acceptance).
  Merged (checks re-run, acceptance records to follow): gap-web-reach,
  gap-lib-style, w-talent-signup, w-skills-adopt, w-launch-walk,
  w-blender-survey, w-fable-pool (per-service doors switched; split
  won 5/6 A/B; warm cache >= 90% on 10/11), fix-proposal-cost,
  w-studies, and the 27-failure fixer (prompt-cache cost tests pass
  again; gen-models carried by pointer). Full tools suite before the
  last merges: 5720 pass, 23 fail; 19 left, all given to FIX-SUITE-3.
  Running: FIX-SUITE-3, FIX-UI-BANS-ORDERS (told: no exemptions, remove
  the banned three.js classes), FIX-STUDIO-RENDERED, gap-lib-pick part
  c (style and look kinds), W-BLENDER-ADOPT (proofs run on RunPod:
  owner says Blender lives there), W-CINETIC-ADOPT, W-POOL-CHECKS
  (Fable plan items 6-8), W-CAPTIONS, W-REFRAME. Talent sign-up needs a
  real e-mail provider before launch. 4t needs a paid graded run of
  skills/social-design after green.
- 06:05: merged and accepted gap-video-voice (t36 closed), gap-video-
  measure (lip sync and face drift closed; host needs libegl1 and
  libgles2), gap-lib-ui (4 to 20 families; orders reach them only
  after LIB-11, now gap-lib-pick). Merged fix-studio-rendered but not
  accepted: studio rendered.test.ts fails 2, sent back. Edit guard now
  treats claude/gap-* as workers (973efa724). 4lr enforced by
  tools/branch-delete.mjs. 4wh: trained character, enlarge and new
  frames, relight after launch (not excepted). Fixer subagent on the
  27 suite failures and the media-studio type error (incl. the two
  prompt-cache cost tests). FIX-UI-BANS-ORDERS: 13 of 16 fixed; three
  vendored three.js hits ruled vendored-bundle.
- 05:46: owner rulings 4vz-4wg in the ledger (4K after launch, Arabic
  does not hold the launch, self-serve and app-edit logo rows out,
  talent sign-up in, no real-order runs now). fix-no-4k and w-debt-6
  merged. 17 overdue debts re-dated with a next unit each; 4i
  enforced. 18 workers running: W-FABLE-POOL, W-TALENT-SIGNUP,
  FIX-UI-BANS-ORDERS, FIX-STUDIO-RENDERED, gap-ban-fit-a and b,
  gap-depth-relight, gap-web-reach, gap-video-measure and voice,
  gap-lib-ui, 3d and style, gap-cursors, W-LAUNCH-WALK,
  W-SKILLS-ADOPT, W-STUDIES, FIX-PROPOSAL-COST (brief
  docs/briefs/w-gap-unit.md, slice in each kickoff). Open rows left
  after these: judged work (after green, 4vx), speed (after 4wg),
  price (owner at launch), and 4pa/4pc model limits.
- 05:10: workers done, branches in or to merge: cap-soc-static (10 of
  11 rows; t15 people waits on the review hold), FIX-STUDIO-RENDERED
  (studio 1898 pass; new CI job studio-tests fetches real media),
  w-arabic-move-1 and 4 (seat tier refused by their auto mode; the lead
  runs it). Seat-tier gate running from the lead for 33 groups after a
  LanguageTool restart (first pass held: checker down). Fixer for the
  last suite failures still running. W-METER-CEILINGS running.
- 04:50: into the branch: cap-web-orders (24 rows), cap-soc-film (4),
  cap-soc-3d (6), fix-film-describe, cap-web-bake (5), cap-scene-chat
  (1), fix-followups-7 (5 of 6), w-arabic-move-3 and 5. No client
  Arabic is left queued in code: every file is gated, sample,
  matching, internal or fixed (58 groups gated). Suite fixes in:
  over-length packs, Arabic apply after the move, call-site lists.
  Records and full suite re-run follow. cap-soc-motion is re-merging
  with the film code. Reported, to merge: cap-bake-exports (t05).
  New: W-METER-CEILINGS (4i, sourced ceilings only). Owner items:
  Gemini relay key and NODE_USE_ENV_PROXY=1 for judged social video;
  charge for 4K exports or not; free-text Arabic chat replies.
- 04:20: accepted cap-ads-walk, w-arabic-move-2, W-DEBT-1. pnpm
  typecheck green (tc=0). Tools suite 5574 pass, 10 fail (new files
  missing from call-site lists, flow map, 4ol judge context, one
  Arabic apply test, validate-pack, and 4mx owner redate): an
  in-session fix worker is on 9 of them. Waiting to merge after it:
  cap-web-orders (24 rows), cap-soc-film (4), cap-web-bake (5),
  cap-soc-3d (6), w-arabic-move-3, FIX-FOLLOWUPS-7 (5 of 6; meter
  ceilings need a sourced brief). Running: FIX-FILM-DESCRIBE,
  cap-scene-chat, cap-bake-exports, cap-soc-static, cap-soc-motion,
  FIX-STUDIO-RENDERED, w-arabic-move-1, 4, 5 (sectors held: clear
  word by word with reasons).
- 03:50: accepted cap-web-adapt (loader-intro, keys-scroll closed).
  W-CONCEPT-WIRE in the branch; open until its live run, after
  judging lifts). WebGL budget: detector misread fixed, stage pixel
  ratio capped at 2, lab/reach classed lab-capture (0 new bans).
  Under review on the integration branch (records follow their test
  re-run): cap-ads-walk (14 ads rows), w-arabic-move-2 (20 groups
  gated), w-arabic-move-3, W-DEBT-1 (18 rules enforced; pool report
  built, 4vo). Reported, to merge: cap-soc-film (4 rows), cap-web-bake
  (5 rows), cap-soc-3d (6 rows). Open faults: film description step
  (Gemini, 16k output) leaves film orders held; scene-chat has no
  form. Full tools suite and typecheck re-running.
- 03:20: merged rows-reach website (20 rows closed by real orders),
  social-content (6), social-campaigns and seo-geo (0); W-DEBT-2,3,5
  (about 40 more rules enforced by tests); FIX-GREEN-4A/4B;
  FIX-FOLLOWUPS-6 (scoped wasm for Meshopt; KTX2 textures fall back,
  'unsafe-eval' stays banned; --stub blocks model calls; bake cap 3;
  runtime 417 KB to 310 KB); W-REACH-SEO (an SEO order reaches the
  fixes); w-arabic-move-1, 4, 6 (Arabic seat tier unblocked:
  claude-seat.mjs fix 471cf764). Tools suite 5498 pass, 6 fail; 5 of
  the 6 fixed since. Left red: ledger-map 4mx (debts past due: owner
  redate, 4ql precedent). Running build units: cap-web-adapt,
  cap-web-bake, cap-web-orders, cap-soc-static, cap-soc-film,
  cap-soc-motion, cap-soc-3d, cap-ads-walk, W-CONCEPT-WIRE,
  FIX-FOLLOWUPS-7, w-arabic-move-1..5 seat tier, W-DEBT-1,
  FIX-STUDIO-RENDERED.
- 02:50: merged W-DEBT-4 (13 rules now enforced by tests),
  FIX-GREEN-2 items 6-10 (pnpm typecheck green except runner
  spend.d.mts, being fixed), rows-reach logo and seo-geo (no rows
  closable yet: logo's 16 by-design rows need an owner ruling; SEO
  lacks an order reach proof). Found: about 2,900 client Arabic
  strings still in code; W-ARABIC-MOVE-1..6 move and gate them.
  Found: create pass, edit pass and blind bar test not in the live
  concept flow; W-CONCEPT-WIRE wires them (director-led five behind
  a flag, 4vu). W-REACH-SEO proves an SEO order reaches the fixes.
  Arabic gate spend so far USD 35.14 (4vx: no cap). Only red rules
  test: ledger-map 4mx (debts due 20 Dec; W-DEBT-1,2,3,5 running).
- 02:30: merged review reach-mm (11 bugs fixed: entity decoding,
  double escaping, bake file keys, two side doors into the page),
  capc-wire follow-ups (banned-block marks, font re-layout, dispose
  restores markup, web segment cap 9000), FIX-GREEN-3 (rules tests
  4ve 4dd 4eh 4fq 4md). Rules suite 405/405. Started R6: rows-reach
  for website (+pending web-c), social-content, social-campaigns,
  logo, seo-geo; and FIX-FOLLOWUPS-6 (scoped wasm for KTX2,
  cloth-layer pause, --stub made a model call, bake cap, runtime
  size). Running also: W-DEBT-1..5, FIX-GREEN-2 (8, 10), FIX-GREEN-4A
  and 4B, FIX-STUDIO-RENDERED.
- 02:17: merged W-CAPC-WIRE (15 fx blocks placeable, 62 in all;
  electric, path-scrub, text-glyph, lanyard held out with reasons;
  nested mounts fixed), review capc-gl part 2, FIX-FOLLOWUPS-5
  (spend isolation, ui-bans scan 9 min to 3 s, ffprobe paths).
  Tools suite: 5484 pass, 38 fail (13 were stale local worktrees,
  removed). Ledger debt: 134 rules without a test due by 22 Dec (20
  overdue): W-DEBT-1..5 running. Also running: FIX-GREEN-2 (8, 10),
  FIX-GREEN-3, FIX-GREEN-4, capc-wire follow-ups, FIX-STUDIO-RENDERED,
  review reach-mm.
- 01:47: merged R2B-markup (17 blocks), R2B-media (11), R4 pool
  (website segment lists 47 placeable blocks and the page gates; the
  block list and the reel catalogue reach makers only through the
  door, not the task; reviewer cache reads 93-99%), FIX-GREEN-2 items
  1-5, reviews capc-ui (8 bugs), capc-text (29 tests), capc-gl (15).
  Running: W-CAPC-WIRE (19 fx placeable, fx Arabic into the gate,
  font re-layout, dispose keeps markup), FIX-GREEN-2 items 6-10,
  FIX-FOLLOWUPS-5 (items 1-7), FIX-STUDIO-RENDERED, review reach-mm,
  review capc-gl (bg-retro, gallery-fx). Queued: scoped
  wasm-unsafe-eval for ktx2-model; cloth-layer offscreen pause; R6.
- 01:22: 20 branches merged at d8c0ae655 (17 capc web effects,
  Arabic held-2 with 30 groups gated, seat-film: films judged by the
  written description, R2B-stage: 19 of 54 web blocks placeable).
  Finished sessions archived. Open: review-arabic-gate test 9
  (FIX-GREEN-2 item 6). Queued: capc-wire after bg-retro and
  gallery-fx; then R6 rows, then judging, then the Fable sessions.
- Records still owed: W-ARABIC-GATE (arabic-bypass,
  FIX-GREEN-2 item 1), w-ci-green (rules tests, FIX-GREEN-2 item 7),
  w-deploy-ready (apps/web tsc, FIX-GREEN-2 item 8),
  w-review-social-host and W-FABLE-REVIEW (no verification file yet).
  Records are written only after their checks pass.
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
