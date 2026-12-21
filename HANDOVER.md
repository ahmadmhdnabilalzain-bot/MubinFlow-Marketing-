# Handover

## START HERE (lead, 20 December 2026: new account)

Updated: 2026-12-21T14:52Z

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
- 14:52Z Accepted W-WEB-FIX-SITE r2 (GPU rows not measurable:
  SwiftShader on the cloud GPU; pods all terminated, ~USD 0.35).
  Merged W-STAGING-2 r2; Render redeploys integration (NODE_OPTIONS
  768, memory ~540 of 2048 MiB). Owner asked to check the Supabase
  URL configuration. Web vitest 16 fail / 1041 pass, routed to
  FIX-SUITE-3 slice 9. W-OWN-SITE-3 reruns the council under 4xs-4xu
  (written concepts only).
- 14:40Z Owner rejected all five mubinflow.ae concepts; rules 4xr,
  4xs (every concept carries the whole brief, all clients), 4xt (reads
  as the client's sector; sector-leader study; fresh-eyes check), 4xu
  (owner's site: written concepts first, no pictures until the owner
  picks). W-OWN-SITE-3 remakes five written concepts. Merged
  W-STAGING-2 r2 (start keeps NODE_OPTIONS) and FIX-SUITE-3 slice 8
  (dense start check, WEB-10). GPU pod 2 boot-looped; terminated, no
  pods; W-WEB-FIX-SITE finds the boot fault. Web vitest running.
- 14:17: merged W-INSTANT-BUILD r3 (held-keys guard, 75 pinned;
  host-prod 386/0) and W-WEB-FIX-SITE ui-bans (0 breaches). GPU
  measure: pod 1 ran and was terminated (about USD 0.12); pod 2
  approved within the USD 2 cap. Own site: the concept passed;
  concept-preview (pictures) is running.
- 14:00: merged W-STAGING-2 (Render deploys the integration branch;
  sign-in form and health 200 live, lead re-checked) and
  W-WEB-FIX-SITE r2. RunPod key saved on the environment
  (api.runpod.io works; 60 GB volume, no pods). Next: GPU font
  measure (cap USD 2), ui-bans lab breaches, held-list guard,
  FIX-SUITE-3 slice 8. Own site: concept attempt 9 running.
- 13:40: merged FIX-SUITE-3 3h, W-INSTANT-BUILD r2 and W-WEB-FIX-SITE
  (accepted; lab rebuild 0 faults on six sites). Render web is on
  Standard (owner clicked); Supabase sign-in vars set; W-STAGING-2
  deploys from integration and proves sign-in. Open: host-prod
  order-machines (held English lines, ruled: held list + guard),
  W-WEB-FIX-SITE r2 (wrapLines, ledger-map, font LCP). Own site:
  concept attempt 8 running.
- 13:10: merged FIX-SUITE-3 (Arabic tests) and W-WEB-FIX-POOL, both
  accepted. Owner approved the Render upgrade: the database is now
  paid basic_256mb (no expiry); the web service cannot move from free
  to paid by API, so the owner upgrades it in the dashboard. Platform
  error pages hold Arabic in code (sent to FIX-SUITE-3); loader-intro
  block sent to W-WEB-FIX-SITE. Own site: concept attempt 7 running.
- 12:35: merged W-STAGING (web app live on free Render; full host
  needs about 1 GB, owner asked for the paid size) and
  W-REVIEW-SCRIPTFIRST (5 bugs). Own site: two concept runs refused by
  the flow's gates; maker's revision prompt being fixed (gates kept).
  Running: W-OWN-SITE-3, W-INSTANT-BUILD, W-WEB-FIX-SITE, -PLATFORM,
  -POOL, FIX-SUITE-3.
- 12:20: LEDGER 4xq (owner delegates technical web calls; lead set
  contrast, 44 px, fonts, no loader). Merged review-memory,
  script-first r2, social-doors, fix-suite-3 (perPeriod). Acceptance
  records filed for 14 units. Checklist audits kept in lab/private;
  their three branches wait for deletion once the fixes merge.
  Started W-WEB-FIX-SITE, -PLATFORM, -POOL and W-REVIEW-SCRIPTFIRST.
  Open: 4t ratchet (61 packs without a graded run against 60; graded
  runs need the API, after go-live).
- 12:05: LEDGER 4xe-4xp: owner judges own site (CD loop stays, judge
  off), Gemini relay key saved, form inbox kept private, Start opens the
  app, instant builds outside social with a progress bar, both website
  checklists (visuals win, UAE only, no compliance claims), Insurance
  Brokers page. Owner typed Confirmed: mubinflow.ae brief signed through
  the flow. Merged gs-film-finish, craft camera-colour, script-first r1,
  review-plan, review-retrieval, review-calcap, own-site-3 (judgeBy
  owner). Running: W-OWN-SITE-3 (concepts), W-INSTANT-BUILD, W-WEB200 x3,
  W-SCRIPT-FIRST r2, W-STAGING, gs-social-doors, FIX-SUITE-3,
  W-REVIEW-MEMORY.
- 11:30: LEDGER 4xc (Zernio reads only), 4xd (mubinflow.ae next, after
  running units and a green suite; Fable pool and audit after the site).
  Merged w-ads-roi, w-review-seo-ads r5 and live reads, w-retrieval r4,
  w-ad-scripts r3. Running: W-STAGING (free Render, heap fix),
  W-SCRIPT-FIRST, gs-film-finish, gs-social-doors, FIX-SUITE-3, W-CRAFT
  camera-colour; reviews calcap, memory, retrieval, plan. Owner owes the
  five client-brief answers for mubinflow.ae.
- 11:09: LEDGER 4wy (logo scope), 4wz (no human call), 4xa (scripts first,
  2 working days), 4xb (first day 5 working days). Merged craft cgi-vfx,
  sfx-music, plan-trace, ad-scripts r2, logo-scope, gs-lib-3d, gs-web-enums,
  gs-lib-ui, gs-lib-charts, gs-web-b, gs-static-people, result-lessons r2.
  Left out: gs-wallet-pass (excluded by 4wy). Still running: staging,
  W-SCRIPT-FIRST, W-ADS-ROI, gs-social-doors, gs-film-finish, FIX-SUITE-3,
  W-RETRIEVAL r4, W-REVIEW-SEO r5 (zernio conflict), W-AD-SCRIPTS r3
  (reel segment 4060>4000, shapes into plan-trace).
- 10:39: merged w-review-film r3, fix-suite-3, w-concat-survey,
  w-craft-motion-graphics; regen and ingest clean. LEDGER 4ww (free
  private Render staging, unit W-STAGING) and 4wx (app visuals made by
  our agents through the coded flow, after the freeze). HANDOVER
  trimmed under 250 lines.
- 10:26: merged w-review-seo-ads r3 (Zernio v2 ads, run door),
  w-capacity r1+r2 (16 places, maxRuns 450, vendor gate, disk-clean),
  w-video-acting (+Muse official guide), w-retrieval r3 (hybrid,
  73.6 held-out; r4 running for 85), w-client-memory, w-result-lessons,
  w-pack-30 (+film rate fix: P1 USD 208, P2 401 a month), w-review-film
  r2, w-nb3-guide, logo r2, calendar r3, chain-e (web segment < 9k).
  Ledger 4wu (add craft), 4wv (keep 80 chars). Started W-PLAN-TRACE
  (owner: are guides applied; prompt and media checked against plan).
  Known fails: web-*-live --stub (FIX-SUITE-3).
- 09:50: merged chain-e, fix-large-media r2, w-review-logo (4 kit
  bugs), w-social-calendar r2 (16/30 in host-prod form, insights
  hours), fix-merge-film (film-a, Arabic to fixtures); regen green,
  audit 0, check 8 pass. Started W-CONCAT-SURVEY (own-code editor
  gaps, AGPL tool not run). Owner sources routed: explainer and
  launch video shapes to W-AD-SCRIPTS; short-film toolkit points to
  W-VIDEO-ACTING. Owner: add craft we lack (CGI, VFX, SFX, motion
  graphics): brief w-craft-pack.md, four slices started. Round 2/3
  sent: logo (Arabic in logo-naming, BARRED false holds, kit full),
  calendar (insights sync, capacity source), suite-3 (order-watch,
  live-fix-social, arabic word, capc stub).
- 09:22: merged W-RETRIEVAL r2+r3 (rerank on, Dockerfile in
  packages/host-prod/deploy), fix-large-media (4wj enforced),
  w-review-web, W-GAP-TRIAGE (after-launch status; 254 rows left).
  LEDGER 4wt (retrieval judged on paraphrase, 85% held-out floor).
  Started W-VIDEO-ACTING (face, emotion, action physics; owner's Muse
  links passed on), W-PACK-30 (packs to 16/30). Round 2s: calendar
  (host-prod opener, insights times), large-media (platform streams,
  Range, upload UI), review-seo (ads refusal enforced, pause rule),
  review-web (form handlers, QA after handover), retrieval (embeddings).
- 09:02: owner rulings 4wp (no verdict before the lift counts), 4wq
  (own site is the website judged run), 4wr (social judged run: one
  package 1 order for MubinFlow Marketing itself, one piece at a time),
  4ws (Zernio, first two accounts free). Started W-GAP-TRIAGE and
  reviews W-REVIEW-LOGO, -SEO, -WEB. W-RETRIEVAL round 2 (reranker on,
  synonyms), FIX-SUITE-3 round 3 (enums file for the web door),
  W-CLIENT-MEMORY hookups. Running also: FIX-MERGE-FILM, W-CAPACITY,
  W-SOCIAL-CALENDAR, fix-large-media, parity-web-chain-e.
- 08:48: merged logo-naming-wire (ban words in a data file) and the
  blender path fix. New owner rules 4wk (repeat clients beat the
  previous period), 4wl (results feed the lessons loop), 4wm (month
  made in 24 h, first day 72 h after payment, preview with caption,
  hashtags, date, time), 4wn (package 2 is 30 pieces, client picks
  the video split, default 8/8), 4wo (launch on one app server and
  the 60 GB pod; scale after 2-3 clients). Running: FIX-SUITE-3,
  FIX-MERGE-FILM (film a/b/long merge, captions Arabic literals),
  W-RETRIEVAL, W-CLIENT-MEMORY (now wiring to real orders plus
  dashboard, pacing, report), W-SOCIAL-CALENDAR, W-CAPACITY,
  fix-large-media, parity-web-chain-e. Queued: W-RESULT-LESSONS after
  W-CLIENT-MEMORY merges.
- 08:27: integration at the head below. Merged 12 units (seo
  placements/themes/geo/checks, ads-forecast, logo-mockups, mark-3d,
  relight-order, stack-layers, web-bc, w-reframe, w-captions), then
  web-chain-c, logo-kit-wire, w-card-fix (round 2; 36 website clauses
  wait for door room), film-long, film-b, w-blender-adopt and
  fix-site-qa (built pages are opened and used; dead links, errors,
  covered controls refuse the build). New rulings 4wi (reels up to
  60 s), 4wj (client media 500 MB; 5 MB limit is git only). Open:
  FIX-MERGE-FILM (film-a/b/long merge and logo-kit tests), blender
  path over 80 chars (worker fixing), FIX-SUITE-3, W-RETRIEVAL,
  W-CLIENT-MEMORY. reframe and captions tests need OpenCV and the
  captions Python packages in the deploy.
- 04:20 to 07:30 (21 December): merge and acceptance notes are in
  git history (git log -- HANDOVER.md) and org/acceptance/.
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
