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
  picks); the own-site unit remakes five written concepts. Merged
  W-STAGING-2 r2 (start keeps NODE_OPTIONS) and FIX-SUITE-3 slice 8
  (dense start check, WEB-10). GPU pod 2 boot-looped; terminated, no
  pods; W-WEB-FIX-SITE finds the boot fault. Web vitest running.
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
