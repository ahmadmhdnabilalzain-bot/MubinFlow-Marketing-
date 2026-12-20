# Gaps: the buildable work in units

Drawn from `org/workflow-gaps.json` after the rulings 4uk to 4uo.
Open rows: 47. By blocker: 25 `build`, 21 `owner`, 1 `knowledge`.
This plan covers the 25 `build` rows. The 21 `owner` rows wait for a
hold or a price (4sm, 4ts, 4ua, 4tr, 4me, 4ro, 4uo, 4ky); the one
`knowledge` row (CAM-24) enters through ingest (4uv). Nothing here is
built yet.

## Rules for every unit

- No two units share a file. A shared file (the host wiring) belongs
  to one unit only; the others hand it a port.
- Every unit files a live run with the work (4kg): the real tool, the
  real code path, a realistic case. While judging is held (4sm), a
  step that needs a model or a live ad account uses its recorded
  stand-in, as the journeys do today. A real ad account or real
  platform connection waits (4uo).
- Line length 80, files under about 300 lines, British spelling, UAE
  only (4fq). Each unit adds its tests, runs `npm run check`, and
  runs `node tools/workflow-gaps.mjs --write` for the rows it closes.
- Rows are closed by editing `org/workflow-gaps.json` only in the
  unit's own rows. Two units never edit the same row; the lead merges
  the data file (it is the one shared file, so units send the row
  edits in their report and the lead applies them).

## Content service (rows SOC-*)

### gu-brief-chat (about 3 h) closes SOC-03

- Creates:
  `packages/marketing/src/marketing/services/intake-chat-social.ts`,
  `packages/marketing/tests/marketing/intake-chat-social.test.ts`.
- Changes:
  `packages/marketing/src/marketing/services/intake-chat.ts`
  (routes the content service to the new module).
- Tests: the chat asks about the client's own photos, music (none, no
  lyrics, calm, other), voiceover (voice, language, any Arabic
  dialect the client names) and a scenario the owner did not list
  (a religious client; a client with no budget for reels); a fixed
  list is refused; answers land in the `answers` of the social form
  record.
- Needs: nothing (the record shape is in
  `packages/host-prod/src/social-form.ts` today).
- Live proof: three realistic clients through the real chat route
  with recorded model answers (4sm); transcript filed in
  `docs/verification/gu-brief-chat.txt`.

### gu-social-form (about 3 h) closes SOC-17

- Creates: `apps/web/src/app/start/social/page.tsx`,
  `apps/web/src/app/start/social/actions.ts`,
  `apps/web/src/server/data/social-form-write.ts`,
  `apps/web/tests/social-form.test.ts`.
- Changes: `packages/host-prod/src/social-form.ts` (adds the writer
  and the checks beside `readSocialForm`).
- Tests: platform tick-boxes with logos and handles, preset goals,
  package 1 (four a week) or 2 (seven), no price on the page, the
  record written once per order, a missing handle refused.
- Needs: nothing.
- Live proof: the server action writes the record through the
  production records door; `social-ports` reads it back and sizes the
  first set (the content journey
  `tests/journeys/social-content.test.ts` is read, not edited).

### gu-profile-study (about 3 h) closes SOC-18

- Creates: `packages/ig-study/src/profile-report.ts`,
  `packages/ig-study/tests/profile-report.test.ts`,
  `packages/host-prod/src/study-order.ts`,
  `packages/host-prod/tests/study-order.test.ts`,
  `apps/web/src/app/client/study/page.tsx` (the rotating words).
- Changes: nothing shared.
- Tests: the report names what the client made, sets a bar above the
  client's page and the competitors', opens posts and reels; a
  profile that cannot be read is said so, not guessed; ScrapeCreators
  is not called (4uo).
- Needs: the handles from the form record (shape exists today); it
  can start now and read a fixture record.
- Live proof: our own reader on one public test profile, report
  filed in `docs/verification/gu-profile-study.txt`; the reading
  model is the one the filed bake-off chose
  (`docs/verification/social-study-bakeoff.md`).

### gu-story-reuse (about 2 h) closes SOC-21

- Changes: `packages/host-prod/src/social-ports.ts`,
  `packages/worker-service/src/social-order.ts` (the order asks
  `planPackage` for one story per piece).
- Creates:
  `packages/worker-service/tests/social-order-stories.test.ts`.
- Tests: a first set of N pieces holds N stories; a reel's story and a
  post's story are made from the same piece; the count follows the
  package.
- Needs: nothing.
- Live proof: the first-set run of the content journey shows the
  stories beside the pieces (recorded maker, 4sm); output filed in
  `docs/verification/gu-story-reuse.txt`.

### gu-soc-guard (about 1 h) closes SOC-22

- Creates: `packages/host-prod/tests/social-no-reply.test.ts`.
- Tests (fail when broken, 4uo): no step of the content order reads
  comments or messages or sends a reply; the connector surface the
  content order is given has no reply door.
- Needs: nothing.
- Live proof: the test run filed in
  `docs/verification/gu-soc-guard.txt`, with the planted break shown
  failing.

## Both services

### gu-monthly-billing (about 3 h) closes SOC-23, CAM-23

- Changes: `packages/signup/src/period.ts`,
  `packages/marketing/src/marketing/services/billing-renewal.ts`.
- Creates: `packages/signup/tests/monthly.test.ts`,
  `packages/marketing/tests/marketing/billing-monthly.test.ts`.
- Tests: the two social services take a month in full in advance;
  the renewal notice arrives before the month ends; a renewal opens a
  new order, never a refund or credit (4no); other services keep
  their day-count periods.
- Needs: nothing. Prices stay empty (4ro): the run uses a test price.
- Live proof: a month paid through the recorded Stripe door, the
  notice, then the renewal order, filed in
  `docs/verification/gu-monthly-billing.txt`.

## Ads management service (rows CAM-*)

Platforms follow the proposal in
`docs/plan/ads-management-service.md` (Meta, TikTok, Google and
YouTube, Snapchat, LinkedIn, X, Pinterest). That plan is still a
proposal; the lead confirms the list and the
order of opening before the platform units start.

### gu-ads-form (about 3 h) closes CAM-03

- Creates: `packages/contract/src/marketing-ads-form.ts` (the record
  type), `packages/host-prod/src/ads-form.ts`,
  `apps/web/src/app/start/ads/page.tsx`,
  `apps/web/src/app/start/ads/actions.ts`,
  `apps/web/tests/ads-form.test.ts`,
  `packages/host-prod/tests/ads-form.test.ts`.
- Changes: `packages/contract/src/index.ts` (exports the type).
- Tests: ticked platforms with ad accounts, preset goal, emirates,
  ad language, the monthly ad budget typed by the client and kept
  apart from our fee, package slot unpriced; one record per order.
- Needs: nothing. It writes the record type first; the machine units
  read it, so the lead merges the type file early.
- Live proof: the server action writes the record through the
  production door and the record is read back; filed in
  `docs/verification/gu-ads-form.txt`.

### gu-ads-machine (about 3 h) builds CAM-06, CAM-11, CAM-13, CAM-15, CAM-16

These five rows close when gu-ads-wire files the production-door run.

- Creates: `packages/worker-service/src/ads-core.ts`,
  `packages/worker-service/src/ads-ports.ts` (the ports every other
  ads unit implements), `packages/worker-service/src/ads-order.ts`,
  `packages/worker-service/src/ads-order-texts.ts`,
  `packages/worker-service/tests/ads-order.test.ts`,
  `packages/worker-service/tests/ads-kit.ts`.
- Changes: `packages/worker-service/src/index.ts`.
- Tests: a paid order opens the machine; nothing starts before
  payment; campaigns start paused; the client approves the money
  before launch and silence never approves it; the reminder and the
  7-day question follow `combineWatches`.
- Needs: the record type of gu-ads-form.
- Live proof: a paid ads order run on recorded ad ports through the
  worker-service kit (the pattern of
  `packages/worker-service/tests/schedule-kit.ts`) over a simulated
  month; run filed in `docs/verification/gu-ads-machine.txt`.

### gu-ads-accounts (about 2 h) closes CAM-17

- Creates: `packages/host-prod/src/ads-accounts.ts`,
  `packages/host-prod/tests/ads-accounts.test.ts`.
- Changes: `packages/connect-zernio/src/accounts.ts`,
  `apps/web/src/app/client/connect/[id]/page.tsx`.
- Tests: one button per ticked platform; rights asked are ads,
  comments and messages; an account that is not the client's own is
  refused; no password is ever asked (4gm).
- Needs: gu-ads-form (the ticked platforms) and the ports of
  gu-ads-machine.
- Live proof: the connect pages walked on the recorded door for each
  platform; filed in `docs/verification/gu-ads-accounts.txt`. A real
  connection waits (4uo).

### gu-ads-meta (about 2 h) closes CAM-08

- Creates: `packages/host-prod/src/ads-ports-meta.ts`,
  `packages/host-prod/tests/ads-ports-meta.test.ts`.
- Changes: nothing shared.
- Tests: the paid order builds the Meta campaign paused (campaign, ad
  sets, creatives, ads) within the approved budget and the account
  limit; a plan above the limit is refused.
- Needs: the ports of gu-ads-machine.
- Live proof: the order step against the recorded Meta connector;
  filed in `docs/verification/gu-ads-meta.txt`. The live account test
  (`packages/connect-meta/tests/live-ads.test.ts`) waits (4uo).

### Campaign writers beyond Meta (one unit per package group)

Each creates a campaign writer that starts paused, never raises a
limit and follows the shape of `packages/connect-meta/src/
ads-campaign.ts`. Each needs nothing from another unit.

- **gu-ads-tiktok** (about 3 h) closes CAM-18. Creates
  `packages/connect-tiktok/src/ads-write.ts` and
  `packages/connect-tiktok/tests/ads-write.test.ts`; changes
  `packages/connect-tiktok/src/index.ts`. Uses the Smart+ interfaces
  the proposal names.
- **gu-ads-google** (about 3 h) closes CAM-26. Creates
  `packages/connect-google/src/gads-write.ts` and
  `packages/connect-google/tests/gads-write.test.ts`; changes
  `packages/connect-google/src/index.ts` and
  `packages/connect-google/tests/read-only.test.ts` (the read-only
  pin gains the one approved writer door).
- **gu-ads-snap-linkedin** (about 3 h) closes CAM-27. Creates
  `packages/connect-snapchat/src/ads-write.ts`,
  `packages/connect-snapchat/tests/ads-write.test.ts`,
  `packages/connect-linkedin/src/ads-write.ts`,
  `packages/connect-linkedin/tests/ads-write.test.ts`; changes both
  `src/index.ts`. LinkedIn's tier for creating ad accounts is a
  platform approval, listed as a risk, not code.
- **gu-ads-x-pinterest** (about 3 h) closes CAM-28. Creates
  `packages/connect-x/src/ads-write.ts`,
  `packages/connect-x/tests/ads-write.test.ts`,
  `packages/connect-pinterest/src/ads-write.ts`,
  `packages/connect-pinterest/tests/ads-write.test.ts`; changes both
  `src/index.ts`. Lowest priority (the proposal puts X last).

Live proof for each: the writer against its recorded HTTP door (the
way `connect-meta/tests/ads.test.ts` runs), with the planted breaks
(a raised limit, a started campaign) failing; filed in
`docs/verification/<unit>.txt`. A real account waits (4uo).

### gu-ads-preview (about 2 h) closes CAM-10, CAM-12

- Creates: `packages/worker-service/src/ads-preview.ts`,
  `packages/worker-service/tests/ads-preview.test.ts`.
- Changes: nothing shared.
- Tests: the plan, creatives and budget are mailed with a preview
  link at once; two revision rounds, then the rule says no
  (`decideRevision`).
- Needs: the ports of gu-ads-machine.
- Live proof: the mail queue and the app's act source through the
  production door; filed in `docs/verification/gu-ads-preview.txt`.

### gu-ads-run (about 3 h) closes CAM-19, CAM-20, CAM-22

- Creates: `packages/worker-service/src/ads-run.ts`,
  `packages/worker-service/src/ads-report.ts`,
  `packages/worker-service/tests/ads-run.test.ts`,
  `packages/worker-service/tests/ads-report.test.ts`.
- Changes: nothing shared.
- Tests: daily read of spend per platform; warning at 80 per cent and
  pause at the approved total; changes only inside the approved
  limits; the month's report sets the figures from before we started
  beside the figures now.
- Needs: the ports of gu-ads-machine.
- Live proof: a month of recorded daily figures run through the jobs
  table; the report filed in `docs/verification/gu-ads-run.txt`.

### gu-ads-replies (about 3 h) closes CAM-21

- Creates: `packages/worker-service/src/ads-replies.ts`,
  `packages/worker-service/src/ads-reply-rules.ts`,
  `packages/worker-service/tests/ads-replies.test.ts`.
- Changes: nothing shared.
- Tests: thanks and approved facts answered alone; complaints,
  unpublished prices, health, money, legal and anything on the
  client's "never" list held for the client; regulated sectors get
  no advice and no claim of approval; Meta's 24-hour message window
  is kept; a platform with no reply door promises none.
- Needs: the ports of gu-ads-machine.
- Live proof: recorded comments and messages (Arabic and English,
  one complaint, one price question) through the real step; the
  reply model call is the recorded stand-in (4sm); filed in
  `docs/verification/gu-ads-replies.txt`.

### gu-ads-wire (about 3 h) closes CAM-06, CAM-11, CAM-13, CAM-15, CAM-16

- Creates: `packages/host-prod/src/ads-doors.ts`,
  `packages/host-prod/tests/ads-doors.test.ts`.
- Changes: `packages/host-prod/src/worker.ts`,
  `packages/host-prod/src/runner-wiring.ts`,
  `packages/host-prod/src/index.ts`,
  `tests/journeys/social-campaigns.test.ts`,
  `tests/journeys/order-steps.test.ts` (the parked ads journey runs).
- Tests: the ads machine and its watches are registered once; the
  meta, accounts, preview, run and reply adapters are attached; an
  ads order without a form record is a named hold.
- Needs: gu-ads-machine, gu-ads-accounts, gu-ads-meta, gu-ads-preview,
  gu-ads-run, gu-ads-replies merged (the platform writers attach as
  they land).
- Live proof: the ads journey from sign-up to the first month's
  report through the production door and the jobs table, on recorded
  platform doors; filed in `docs/verification/gu-ads-wire.txt`.

## Order and parallelism (at most 6 at once, 4up)

Start now, all independent: **gu-ads-form**, **gu-brief-chat**,
**gu-social-form**, **gu-monthly-billing**, **gu-ads-tiktok**,
**gu-ads-google**.

Next, also independent: **gu-profile-study**, **gu-story-reuse**,
**gu-soc-guard**, **gu-ads-snap-linkedin**, **gu-ads-x-pinterest**.

After gu-ads-form is merged: **gu-ads-machine**.

After gu-ads-machine is merged: **gu-ads-accounts**, **gu-ads-meta**,
**gu-ads-preview**, **gu-ads-run**, **gu-ads-replies**.

Last: **gu-ads-wire**, after those five (and the platform writers
that are ready).

Prove the path first with one unit (4up): `gu-soc-guard` is the
smallest and touches no shared file.

## Not built here

- The 21 `owner` rows: judging and the senior review (4sm, 4ts,
  4ua), visual making (4tr), client Arabic (4me), prices (4ro), live
  account set-ups (4uo), the site order (4ky).
- CAM-24: the pool split (ads management apart from scheduling),
  through ingest (4uv), once the pool passes.

## Risks and questions for the lead

- 4uk quotes AED 5,000 and 8,000 for the two packages while 4ro keeps
  the price list empty. SOC-24 and CAM-25 wait for the owner; the
  units use test prices only.
- The ads proposal (`docs/plan/ads-management-service.md`) asks the
  owner for the packages, the connection route and the platform
  order. The platform units assume the list there; confirm it first.
- A real Meta ad review, a TikTok and a LinkedIn tier are platform
  approvals that take days to weeks and are not code.
- The scheduling code that ran the old "scheduling and campaigns"
  order (`packages/worker-service/src/schedule-*.ts`) still holds a
  boost step; it stays with the content service until the ads
  machine takes the boost over, and `gu-ads-machine` must not copy it
  in a way that leaves two campaign starters.
