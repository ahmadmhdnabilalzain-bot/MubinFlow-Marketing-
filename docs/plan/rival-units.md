# Rival gaps: the buildable work in units

Drawn from `org/rival-gaps/*.json` (read on branch
`claude/magical-wright-yhgtbn`, 20 December 2026), after rulings 4fq,
4ro, 4sm, 4tr, 4un, 4uo and 4uv. The model is
`docs/plan/gaps-units.md`. Nothing here is built yet. This plan edits no
row; the table at the end (and `docs/plan/rival-units-rows.md`, one line
a row) gives each row's proposed new `unit` value for the lead to apply.

## What the 400 rows are

Open and building rows: 400 (website 100, logo 39, social-content 112,
seo-geo 27, social-campaigns 122). Most rows repeat one gap across many
rivals, so the real work is small. Each row was checked against the
code as it is on the base branch.

| Kind | Rows | Meaning |
| --- | --- | --- |
| met | 37 | merged code already meets it: close with proof |
| in flight | 2 | a running ads unit closes it (gu-ads-replies) |
| owner | 271 | a hold, a price or a decision; no build |
| build | 90 | closed by one of the 30 units below |

Units by kind: knowledge 4, library 6, code 20 (30 in all). Of the 90
build rows, 45 close with one proof walk (`rv-front-walk`).

Held by ruling (rows): 4sm judging or real model timing 79, 4ro prices
55, 4me Arabic gate 45, 4uo live accounts 40, 4tr visual making 9,
4so exception to record 8, 4ky site order 1, 4tj never sold 1. Four
more groups need a plain owner decision: by design (4rl rounds, no
self-serve editor) 16, a human account call 14, editing by chat or
editor 2, a lawful growth method 1. (Total 271.)

## Rules for every unit

- No two units share a file. The files each unit creates are new. The
  few existing files a unit changes are named, and no other unit changes
  them. Shared host files (`packages/host-prod/src/worker.ts`,
  `runner-wiring.ts`, `index.ts`) belong to gu-ads-wire; a unit that
  needs them waits for it.
- The ads units now running are gu-ads-accounts, gu-ads-meta,
  gu-ads-preview, gu-ads-run, gu-ads-replies, gu-ads-wire. None of their
  files (list in `docs/plan/gaps-units.md`) is used here. A unit that
  needs one of their outputs waits for its merge.
- Line length 80, files under about 300 lines, British spelling, UAE
  only (4fq), no price anywhere (4ro), no claim of compliance.
- A model step uses its recorded stand-in (4sm). A real account or real
  platform connection waits (4uo). Nothing is called good (4tr).
- Every unit files a live run (4kg): the real tool, the real code
  path, a realistic UAE case, in `docs/verification/<unit-id>.txt`.
- Knowledge units never touch `skills/` or `pool/` by hand (4uv). A unit
  writes one draft in `docs/knowledge-drafts/<unit-id>.md` (a new
  folder), runs `node tools/pool.mjs search <words>` first so it adds
  nothing the pool holds, then `node tools/pool.mjs ingest <draft>
  --service <id> --segment <seg> --dry-run`, and live ingest only when
  the dry run adds no finding. Ingest rewrites `org/pool-baseline.json`,
  so the four knowledge units land in one lane, one merge at a time.
- A unit does not edit `org/rival-gaps/*.json`; its report lists the
  rows it closes and the lead applies them.

## Rows met already (close with proof)

Each key is the value used in the row table at the end.

- `met:support` (14 social-content `after-sale`): the support page and the
  two rounds. Proof: `apps/web/src/app/support`,
  `apps/web/tests/support-page.test.tsx`.
- `met:scheduling` (14 social-content `delivery`): scheduling moved into
  the content service (4un). Proof:
  `packages/worker-service/src/schedule-order.ts`,
  `docs/verification/gu-soc-wire.txt`,
  `docs/verification/scheduler-run.txt`.
- `met:search-chat` (5 seo-geo `experience`): the order starts from the
  chat and the job table. Proof: `packages/worker-service/src/
  search-order.ts`, `tests/journeys/seo-geo-live.test.ts`,
  `docs/verification/w-f5-search-run.txt`.
- `met:rounds` (1 website `wix.cap33`): chat edits after delivery.
  Proof: `tests/journeys/website-rounds.test.ts` (4rl).
- `met:kit-files` (3 logo `work`: looka, brandmark, brandcrowd): EPS,
  profile pictures and covers. Proof: `packages/brand-kit/src/eps.ts`,
  `social.ts`, `covers.ts`, wired at `kit-extra.ts:135`.

Notes for the lead before closing:

- The logo rows' last clause (ready social post layouts) is not met:
  we make no templates (4tj) and a post is the content service's work.
  Record it as an exception by name (4so) when closing.
- The two 14-row groups are met in code, but each closing needs the
  proof file named; `rv-front-walk` re-runs the content front, so the
  lead may close these two groups with its report.
- `MARKETING_SIGNUP_SERVICES` now lists all five services
  (`packages/contract/src/marketing-intake-chat.ts:19`), so the old
  "one service of five" clause of the website `experience` rows is stale.

## Knowledge units (through ingest only)

The pool already holds crisis, incrementality, creative-testing,
listening, checkout and responsive-layout text (found with
`node tools/pool.mjs search`). Only what it lacks is drafted.

### rv-k-site-story (about 2 h) closes website cap15, cap17

- Creates: `docs/knowledge-drafts/rv-k-site-story.md`.
- Ingest: `--service website --segment craft`.
- Content: a story page per project in a client's own site, a reel of the
  client's own work, three-view index pages, a case told with no client
  figure (the repository is public), media per feature. UAE examples
  only. Reconcile with `skills/web-developer/library/bar/showcase-study.md`.
- Tests: the ingest dry run and `node tools/pool.mjs audit --full` show no
  new finding; `ingest-check` clean.
- Live proof: the ingest output and the audit before and after, filed in
  `docs/verification/rv-k-site-story.txt`; one maker call that opens the
  new file through the door (`node tools/pool.mjs open website/craft`).
- Needs: nothing. This is the unit that proves the ingest path (4up).

### rv-k-site-commerce (about 2 h) feeds rv-site-forms, -booking, -blog, -shop

- Creates: `docs/knowledge-drafts/rv-k-site-commerce.md`.
- Ingest: `--service website --segment craft`.
- Content: booking on a small UAE site (hours, the working week, time
  zone, confirmations in English and Arabic), forms that reach a CRM,
  a blog and post workflow, selling on the client's own site; the
  checkout text already in the pool (`skills/ecommerce/checkout.md`,
  `gulf-commerce.md`) is linked, not copied.
- Tests and proof: as rv-k-site-story, filed in
  `docs/verification/rv-k-site-commerce.txt`.
- Needs: rv-k-site-story merged (one ingest lane).

### rv-k-seo-fix (about 1.5 h) feeds rv-seo-fixes

- Creates: `docs/knowledge-drafts/rv-k-seo-fix.md`.
- Ingest: `--service seo-geo --segment craft`.
- Content: applying fixes through access the client grants: what may be
  changed alone, what is shown first, the change log, the rollback, and
  what is never touched; tracking brand mentions without claiming a
  ranking.
- Needs: rv-k-site-commerce merged. Proof in
  `docs/verification/rv-k-seo-fix.txt`.

### rv-k-roi (about 2 h) feeds rv-roi-content, rv-ads-roi

- Creates: `docs/knowledge-drafts/rv-k-roi.md`.
- Ingest: `--service social-content --segment craft`; the common part
  (honest results wording for a small UAE client) with
  `--service common` so ingest copies it to every service that needs it.
- Content: what a small client can measure, how a report states results
  when attribution is weak, when to say "not measurable yet". It links,
  never repeats, `skills/measurement/incrementality.md`.
- Needs: rv-k-seo-fix merged. Proof in `docs/verification/rv-k-roi.txt`.

## Library units (code for the libraries; no visual is judged, 4tr)

### rv-tuner (about 3 h) closes website horizonx.cap02, unicorn-studio.cap11

- Creates: `packages/site-editor/src/order-export.ts`,
  `packages/site-editor/tests/order-export.test.ts`,
  `apps/web/src/app/client/tune/[job]/page.tsx`,
  `apps/web/src/app/client/tune/[job]/route.ts`,
  `apps/web/tests/tune.test.ts`.
- Changes: `packages/site-editor/src/index.ts` (one export).
- Finding: `packages/site-editor` holds the tuner page and export, but no
  route in `apps/web` or `packages/host-prod` uses it.
- Tests: the client opens the tuner of their own order only; colours stay
  in the brand tokens; reduced motion and the DPR cap hold; the export
  is the client's own piece, never a pack (4tj); English and Arabic.
- Live proof: tune one built hero shader, export it, load the export in
  a headless page; `docs/verification/rv-tuner.txt`.
- Needs: nothing.

### rv-finish-editor (about 2.5 h) closes website horizonx.cap03

- Creates: `packages/finish-editor/**` (new package: page, controls,
  tests); `apps/web/src/app/client/finish/[job]/page.tsx`.
- Changes: nothing shared. It reads `packages/finish` and
  `packages/image-effects`; it edits neither.
- Tests: the client adjusts only their own order's pictures; the export
  passes `colourCheck`; no look is offered as a download pack.
- Live proof: one order picture finished and exported at two sizes;
  `docs/verification/rv-finish-editor.txt`.
- Needs: nothing.

### rv-mockup-video (about 2.5 h) closes website horizonx.cap04

- Creates: `packages/mockup-studio/src/video.ts`,
  `packages/mockup-studio/tests/video.test.ts`.
- Changes: `packages/mockup-studio/src/index.ts` (one export).
- Tests: a 1080p clip from an existing keyframe path; length, frame rate
  and size budget; delivered to the client's order only.
- Live proof: one mockup clip rendered and probed with
  `node tools/web.mjs` free tools or ffprobe; filed as
  `docs/verification/rv-mockup-video.txt`.
- Needs: nothing. LIB-5 (new scenes) is held (4tr) and owns the rest of
  that folder, so no meeting while the hold stands.

### rv-model-upload (about 3 h) closes website unicorn-studio.cap13

- Creates: `packages/site-runtime/src/scenes/client-model.ts`,
  `packages/site-runtime/tests/client-model.test.ts`,
  `apps/web/src/app/client/model/[job]/route.ts`,
  `apps/web/tests/model-upload.test.ts`.
- Changes: nothing shared; it calls `packages/asset-pipe` (optimise,
  measure) and edits neither.
- Tests: only glb or gltf; size and triangle budget; a file that fails
  the check is refused in plain words; the model is the client's own.
- Live proof: a real glb through upload, asset-pipe, and a built scene;
  `docs/verification/rv-model-upload.txt`.
- Needs: nothing.

### rv-svg3d (about 3 h) closes website horizonx.cap50

- Creates: `tools/svg-to-3d.mjs`, `tools/svg-to-3d.test.mjs`,
  `packages/vectorise/src/extrude.ts`,
  `packages/vectorise/tests/extrude.test.ts`.
- Changes: nothing shared.
- Tests: a client mark in becomes a glb with ground contact and a
  budget (`tools/lib/model-metrics.mjs` checks); a mark that cannot be
  extruded is refused. No quality claim (4tr).
- Live proof: one real mark, glb checked by `tools/lib/asset-3d/
  glb-check.mjs`; `docs/verification/rv-svg3d.txt`.
- Needs: lead confirms the 4tr pause leaves tool code free.

### rv-view-index (about 2 h) closes website obys-agency.cap18

- Creates: `packages/ui-library/src/elements/index-views/**` (new
  folder: vertical, horizontal and grid views, tests).
- Changes: nothing shared; LIB-2a to 2c own other folders.
- Tests: the three views share one data list; keyboard and reduced
  motion; Arabic right to left; `node tools/check-ui-bans.mjs` clean.
- Live proof: the component rendered on a phone and desktop viewport with
  `tools/capture.mjs`; `docs/verification/rv-view-index.txt`.
- Needs: lead confirms the 4tr pause leaves component code free.

## Code units: website

### rv-site-proof (about 2 h) closes website horizonx.cap05, figma.cap30

- Creates: `packages/site-check/src/tablet.ts`,
  `packages/site-check/tests/tablet.test.ts`.
- Changes: `packages/site-check/src/run.ts` (the viewport tags: today
  only "phone" and "desktop", at line 32).
- Tests: a built site is checked at a tablet width; a layout break at
  tablet fails; the built-site checklist names the check.
- Live proof: the check on one built site, a planted break failing;
  `docs/verification/rv-site-proof.txt`.
- Needs: nothing. Smallest code unit: it proves the code path.

### rv-site-forms (about 3 h) closes website lovable.cap24, wix.cap38

- Creates: `packages/site-forms/**` (new package: form block, submit
  handler, tests).
- Changes: nothing shared. It uses `packages/connect-crm` and
  `packages/connect-email` through their ports.
- Tests: a form on a built site reaches the client's CRM or inbox; a
  consent line in both languages; spam guard; no data kept beyond the
  hand-over; a failing door is a named hold.
- Live proof: one submit through the recorded CRM door and the mail door;
  `docs/verification/rv-site-forms.txt`.
- Needs: nothing (rv-k-site-commerce informs it; not blocking).

### rv-site-booking (about 3 h) closes website wix.cap37

- Creates: `packages/site-booking/**` (new package: slots, hours of the
  UAE working week, confirmation in English and Arabic, tests).
- Changes: nothing shared. It uses the client's calendar through a port.
- Tests: no double booking; time zone fixed to the UAE; a change or
  cancel link; a failed calendar write is a named hold.
- Live proof: three bookings and one clash on the recorded calendar
  door; `docs/verification/rv-site-booking.txt`.
- Needs: nothing.

### rv-site-blog (about 2.5 h) closes website wix.cap39

- Creates: `packages/site-blog/**` (new package: post model, draft,
  approve, publish through `packages/site-deploy`, tests).
- Changes: nothing shared.
- Tests: a post is drafted, shown to the client, approved, published;
  nothing publishes without the client's approval; Arabic posts keep
  right-to-left; the feed is valid.
- Live proof: one post from draft to the built page;
  `docs/verification/rv-site-blog.txt`.
- Needs: nothing.

### rv-site-shop (about 3 h) closes website lovable.cap25, wix.cap36

- Creates: `packages/site-shop/**` (new package: product, cart, checkout
  page, orders, tests).
- Changes: nothing shared. It may sit beside `packages/connect-shopify`
  (a client with a Shopify shop keeps it); it does not copy it.
- Tests: UAE only (4fq); prices come from the client, never from us
  (4ro); a payment goes to the client's own account, never ours; a refund
  rule is the client's; no card data is stored.
- Live proof: one order on the recorded payment door;
  `docs/verification/rv-site-shop.txt`. A real merchant account waits
  (4uo).
- Needs: nothing.

### rv-site-wire (about 2 h) closes no row on its own

- Changes: `packages/page-templates/src/registry.ts` and `blocks-mid.ts`
  (attach the four blocks); `packages/marketing/src/marketing/services/
  concept-pick.ts` only if it exists then (LIB-11 owns it).
- Creates: `packages/page-templates/tests/commerce-blocks.test.ts`.
- Tests: a maker can pick form, booking, blog and shop blocks by brief;
  none is offered as a ready site (4tj).
- Live proof: one built site with all four, through the website order;
  `docs/verification/rv-site-wire.txt`.
- Needs: rv-site-forms, rv-site-booking, rv-site-blog, rv-site-shop.

### rv-scene-chat (about 3 h) closes website unicorn-studio.cap12

- Creates: `packages/marketing/src/marketing/services/scene-chat.ts`,
  `packages/marketing/tests/marketing/scene-chat.test.ts`.
- Changes: nothing shared. It reads the editor schema of
  `packages/site-editor` and edits no file there.
- Tests: the client's words move only the parameters the schema lets
  them (colour, speed, density); a request outside it is said so; it
  counts as a round after delivery (4rl); fact fixes use none.
- Live proof: three real requests through the real chat route with the
  recorded model stand-in (4sm); `docs/verification/rv-scene-chat.txt`.
- Needs: nothing.

### rv-combo-order (about 3 h) closes website obys-agency.cap19

- Creates: `packages/worker-service/src/combo-order.ts`,
  `packages/marketing/src/marketing/services/combo-chat.ts`,
  `packages/worker-service/tests/combo-order.test.ts`,
  `packages/marketing/tests/marketing/combo-chat.test.ts`.
- Changes: nothing shared; its registration waits (see Needs).
- Tests: one identity and website order with one concept for both; no
  price (4ro); each service keeps its own rounds; either half can stand
  alone.
- Live proof: one combined order through the production door on the
  recorded stand-ins; `docs/verification/rv-combo-order.txt`.
- Needs: gu-ads-wire merged (it owns the host registration files).

### rv-front-walk (about 2 h) closes 45 rows (see the table at the end)

- Creates: `tests/journeys/front-walk.test.ts`,
  `docs/verification/rv-front-walk.txt`.
- Changes: nothing. It reads the client screens
  (`apps/web/src/app/client/piece/[id]/page.tsx`, `.../preview/[job]`,
  `.../plan`, `.../figures`) and the `components/client` pieces.
- Tests: the client sees, approves and comments on a piece; a website
  concept preview shows while the site builds; a post cannot publish
  without approval; the ads plan screen asks for the money before launch;
  English and Arabic. A screen that fails is reported, not fixed here.
- Live proof: the walk through the real screens on the production door,
  screenshots by `tools/capture.mjs`; filed in the report file above.
- Needs: nothing. Rows closed: website `experience` 13, social-content
  `experience` 14 and `cap-approval-before-publish` 4, social-campaigns
  `experience` 14.

## Code units: search and optimisation

### rv-seo-walk (about 2 h) closes 4 seo-geo rows

Rows: seosherpa `after-sale` and `delivery`, digitalgravity `after-sale`
(2 rows).

- Creates: `tests/journeys/seo-report-revise.test.ts`,
  `docs/verification/rv-seo-walk.txt`.
- Changes: nothing.
- Tests: the monthly report arrives; the client asks for a revision; the
  revise step runs; the next month's report follows (the sprint cadence).
- Live proof: a simulated month through the production door on the
  recorded engine stand-ins (4sm); the filed file above.
- Needs: nothing.

### rv-seo-fixes (about 3 h) closes 3 seo-geo rows

Rows: ayrank `delivery`, seotechexperts `delivery` and `work`.

- Creates: `packages/worker-service/src/search-fixes.ts`,
  `packages/worker-service/tests/search-fixes.test.ts`.
- Changes: `packages/host-prod/src/search-doors.ts` (one door).
- Tests: a fix is applied only through access the client grants
  (`packages/connect-wordpress` apply and rollback); shown first and
  approved; every applied fix is logged; a failed one is rolled back;
  mention tracking with live asks stays held (4sm).
- Live proof: one fix through the recorded WordPress door with its log
  and rollback; `docs/verification/rv-seo-fixes.txt`.
- Needs: rv-k-seo-fix merged. `seotechexperts.work` stays building until
  live asks run (4sm).

## Code units: content service (4un)

### rv-roi-content (about 3 h) closes social-content cap-period-report (7)

- Creates: `packages/worker-service/src/social-report-roi.ts`,
  `packages/worker-service/tests/social-report-roi.test.ts`.
- Changes: `packages/worker-service/src/schedule-campaign.ts` (the
  period `report` function, line 63, calls the new module).
- Tests: the report sets what the client can measure (reach, clicks,
  enquiries they report) beside what we posted; "not measurable yet" is
  said plainly; no claim of revenue; both languages.
- Live proof: a simulated month of recorded figures through the jobs
  table; `docs/verification/rv-roi-content.txt`.
- Needs: rv-k-roi merged for the wording; the code may start on a
  fixture text.

### rv-sched-labels (about 2 h) closes no row on its own

Prepares social-content `cap-multi-platform-scheduling` (3 rows), which
is held for real platform acceptance (4uo).

- Changes: `packages/connect-tiktok/src/publish.ts`,
  `packages/connect-youtube/src/publish.ts`, and one test in each package.
- Tests: the label fields for AI-made content match the platforms' own
  documentation, read on the day and quoted in the unit's report.
- Live proof: the two publish requests built and compared with the
  documented fields; `docs/verification/rv-sched-labels.txt`.
- Needs: nothing.

## Code units: ads service (4uo)

All wait on nothing except where named; all use `ads-ports.ts` and
`tests/ads-kit.ts` (merged with gu-ads-machine), and create new files.

### rv-ads-listen (about 3 h) closes social-campaigns cap-social-listening (5)

- Creates: `packages/worker-service/src/ads-listen.ts`,
  `packages/worker-service/tests/ads-listen.test.ts`.
- Tests: the order reads public mentions with `packages/listening`
  (share of voice, sentiment); weekly digest to the client; no reply is
  sent (replies are gu-ads-replies); Arabic and English queries.
- Live proof: a fixture week of mentions through the order step;
  `docs/verification/rv-ads-listen.txt`. ScrapeCreators is not called
  (4uo).
- Needs: nothing. Registration waits for gu-ads-wire.

### rv-ads-crisis (about 2.5 h) closes social-campaigns cap-crisis-management

- Creates: `packages/worker-service/src/ads-crisis.ts`,
  `packages/worker-service/tests/ads-crisis.test.ts`.
- Tests: a spike in negative mentions or comments (`packages/engine`
  spike alarm) pauses new spend and holds auto-replies, and alerts the
  client with the pool's crisis playbook; the client lifts it, silence
  never does.
- Live proof: a recorded spike through the order step;
  `docs/verification/rv-ads-crisis.txt`.
- Needs: nothing. Registration waits for gu-ads-wire.

### rv-ads-preflight (about 2.5 h) closes jellyfish preflight row

- Creates: `packages/worker-service/src/ads-preflight.ts`,
  `packages/worker-service/tests/ads-preflight.test.ts`.
- Tests: creatives are ranked by `packages/reader-panel` before spend;
  the result is advice, not a promise of results; the model step is the
  recorded stand-in (4sm).
- Live proof: three creatives ranked through the order step;
  `docs/verification/rv-ads-preflight.txt`.
- Needs: nothing.

### rv-ads-commerce (about 3 h) closes vaynermedia social-commerce row

- Creates: `packages/worker-service/src/ads-commerce.ts`,
  `packages/worker-service/tests/ads-commerce.test.ts`.
- Tests: a client shop's product feed (`packages/feed-opt`,
  `packages/connect-shopify`) becomes a catalogue ad plan, paused, inside
  the approved budget; a product with no price from the client is left
  out; UAE only (4fq).
- Live proof: one shop's feed through the order step on the recorded
  door; `docs/verification/rv-ads-commerce.txt`.
- Needs: nothing.

### rv-ads-roi (about 3 h) closes social-campaigns cap-roi-attribution (3)

- Creates: `packages/worker-service/src/ads-roi.ts`,
  `packages/worker-service/tests/ads-roi.test.ts`.
- Changes: `packages/worker-service/src/ads-report.ts` (one call; this
  is gu-ads-run's file).
- Tests: the month's report adds results from `packages/conversions` and
  `packages/attribution`, with the honest wording of rv-k-roi.
- Live proof: a month of recorded figures through the jobs table;
  `docs/verification/rv-ads-roi.txt`.
- Needs: gu-ads-run merged; rv-k-roi merged.

### rv-ads-dashboard (about 2.5 h) closes mixbloom dashboard row

- Creates: `apps/web/src/app/client/ads-figures/page.tsx`,
  `apps/web/tests/ads-figures.test.ts`.
- Tests: the client sees spend, limit and results per platform in the
  app's own look (no rival branding); read-only; both languages.
- Live proof: the page on the recorded month; filed in
  `docs/verification/rv-ads-dashboard.txt`.
- Needs: gu-ads-run merged (its report is the source).

### rv-timing (about 2 h) closes no row on its own

Prepares the 46 `speed` rows, which stay held for the real writer (4sm)
and live accounts (4uo).

- Creates: `tools/order-timing.mjs`, `tools/order-timing.test.mjs`.
- Tests: from the jobs table, the minutes from payment to the first
  deliverable per service; a missing stamp is said, never guessed.
- Live proof: the tool on the filed recorded runs, one line per service
  (a stand-in time is labelled as one); `docs/verification/rv-timing.txt`.
- Needs: nothing.

## Order and parallelism (the lead's cap, 4up and 4uz)

Start now, all independent (23): **rv-k-site-story** (proves the ingest
path), **rv-site-proof** (proves the code path), rv-front-walk,
rv-seo-walk, rv-timing, rv-sched-labels, rv-tuner, rv-finish-editor,
rv-mockup-video, rv-model-upload, rv-svg3d, rv-view-index, rv-scene-chat,
rv-site-forms, rv-site-booking, rv-site-blog, rv-site-shop,
rv-roi-content, rv-seo-fixes, rv-ads-crisis, rv-ads-preflight,
rv-ads-listen, rv-ads-commerce.

If the lead keeps fewer slots, start in this order: rv-k-site-story,
rv-site-proof, rv-front-walk (45 rows), rv-site-forms, rv-site-shop,
rv-tuner, rv-roi-content, rv-seo-fixes, then the rest.

Wait:

- rv-k-site-commerce, then rv-k-seo-fix, then rv-k-roi: one ingest
  lane, each after the one before is merged.
- rv-site-wire: after rv-site-forms, -booking, -blog and -shop.
- rv-ads-roi and rv-ads-dashboard: after gu-ads-run.
- rv-combo-order, and the registration of rv-ads-listen, -crisis,
  -preflight and -commerce: after gu-ads-wire.

## Not built here (owner)

- 4sm, judging: 79 rows (side by side, timing with the real writer, live
  engine asks). 4ro, prices: 55 rows. 4me, Arabic gate: 45 rows. 4uo,
  live accounts and real platform acceptance: 40 rows.
- 4tr, visual making: 9 rows (the library kinds of
  `docs/plan/element-library.md`: LIB-1 to LIB-9 and LIB-12, which make
  shaders, models, textures, scenes and sounds, and media per feature).
  The plan's LIB-10 is rv-svg3d; LIB-11 stays with its own owner unit.
- 4ky, the site order: 1 row (case studies need real client work).
- Exceptions to record by name (4so): card platform features of the
  logo rivals (wallet passes, CRM sync, lead capture) 2 rows; studio
  services (strategy, naming, packaging, spatial) 4 rows; linking, not
  selling, domains (wix.cap42) 1 row; the mutant `delivery` row
  ("none found") 1 row. Under 4tj: library access for clients
  (horizonx.cap07) 1 row.
- Plain owner decisions: logo experience and after-sale by design (two
  rounds, no self-serve editor, 4rl) 16 rows; a human account call and
  review call (social-campaigns `after-sale`) 14 rows (the ROI half is
  rv-ads-roi); a client editor or CMS after delivery (figma.cap29,
  wix.cap34) 2 rows; a lawful growth method (99dollarsocial) 1 row.

## Risks and questions for the lead

- 4tr: confirm the pause leaves tool and component code (rv-svg3d,
  rv-view-index, rv-tuner) free, or move those two to the hold list.
- The ingest baseline file is shared by every knowledge unit; the lane
  rule above avoids a merge clash. If two must run together, merge the
  baseline by running `node tools/pool.mjs ingest-check` after.
- The old gap texts are stale in places (U-numbers, "separate scheduling
  service"); the new `unit` values below replace them.
- A plain owner decision (human call, editor, growth add-on) blocks the
  launch of a service under 4sl until it is made or excepted (4so).

## Proposed `unit` values (apply to `org/rival-gaps/*.json`)

Full per-row list: `docs/plan/rival-units-rows.md` (one line a row,
400 lines). Grouped here by service and aspect. A bare id such as `cap02` is one
row of that kind; a number in brackets is a count of rows.

**website**

- `owner:4sm`: work (13), speed (13), cap32
- `rv-front-walk`: experience (13)
- `owner:4me`: arabic (13)
- `owner:4ro`: price (13)
- `rv-tuner`: cap02, cap11
- `rv-finish-editor`: cap03
- `rv-mockup-video`: cap04
- `rv-site-proof`: cap05, cap30
- `owner:4tr`: cap06, cap21, cap47, cap48, cap49, cap51, cap52, cap53, cap54
- `owner:4tj`: cap07
- `rv-scene-chat`: cap12
- `rv-model-upload`: cap13
- `rv-k-site-story`: cap15, cap17
- `rv-view-index`: cap18
- `rv-combo-order`: cap19
- `rv-site-forms`: cap24, cap38
- `rv-site-shop`: cap25, cap36
- `owner:4ky`: cap28
- `owner:edit-by-chat`: cap29, cap34
- `met:rounds`: cap33
- `rv-site-booking`: cap37
- `rv-site-blog`: cap39
- `owner:4so`: cap42
- `rv-svg3d`: cap50

**logo**

- `met:kit-files`: work (3)
- `owner:4sm`: speed (5)
- `owner:by-design`: experience (7), after-sale (9)
- `owner:4ro`: price (9)
- `owner:4so`: work (6)

**seo-geo**

- `owner:4sm`: work (3), after-sale (2)
- `rv-seo-fixes`: work, delivery (2)
- `met:search-chat`: experience (5)
- `owner:4me`: arabic (4)
- `rv-seo-walk`: after-sale (3), delivery
- `owner:4so`: delivery
- `owner:4ro`: price (5)

**social-content**

- `owner:4sm`: work (14), speed (14)
- `rv-front-walk`: experience (14), cap-approval-before-publish (4)
- `owner:4me`: arabic (14)
- `met:support`: after-sale (14)
- `met:scheduling`: delivery (14)
- `owner:4ro`: price (14)
- `owner:4uo`: cap-multi-platform-scheduling (3)
- `rv-roi-content`: cap-period-report (7)

**social-campaigns**

- `owner:4sm`: work (14)
- `owner:4uo`: speed (14), delivery (14), cap-paid-campaigns (9)
- `rv-front-walk`: experience (14)
- `owner:4me`: arabic (14)
- `owner:human-call`: after-sale (14)
- `owner:4ro`: price (14)
- `rv-ads-roi`: cap-roi-attribution (3)
- `gu-ads-replies`: cap-community-management (2)
- `rv-ads-listen`: cap-social-listening (5)
- `rv-ads-crisis`: cap-crisis-management
- `rv-ads-dashboard`: cap-white-label-dashboard
- `rv-ads-preflight`: cap-preflight-testing
- `rv-ads-commerce`: cap-social-commerce
- `owner:lawful-growth`: cap-growth-addon
