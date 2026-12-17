# Gap units: the fix plan

Worker w-gap-plan. Each unit is 2 to 4 hours for one Sonnet worker. No two units
share a file (checked by script). Rows are in gap-reconcile.md.

## Rules for every unit

- A file marked (new) is created by the unit. Any other path exists today.
- No unit edits package.json. A new check is a new test file under tools/ or a
  package's tests/, which `node --test tools/*.test.mjs` and the package test
  run already pick up.
- Every unit proves its change by a live scenario the same day (LEDGER 4kg) and
  files the run output with the work. The lead re-runs it before accepting.
- Each test below is written so that it fails when the rule is broken: the
  worker plants the fault, sees the failure, removes the fault, sees a pass.
- A unit marked after: waits for the unit or event named.

## Order

Wave 1: conflicts and missing rules
  U08 price-table (10 rows)
  U05 client-questions (7 rows)
  U01 auth-and-signup (4 rows)
  U06 client-words (4 rows)
  U07 service-names (7 rows) after: owner call on the search line name (see
      reconcile)
  U04 picture-routes (2 rows) after: visual-flow merged (shares
      tools/check-picture-plan.mjs)
  U26 site-v2 (6 rows) after: client-zero (4ky) may rebuild the site
  U14 media-guards (7 rows) after: usage-ledger merged (4bt); owner confirmation
      opens the gate (4fj)
  U02 lifecycle-data (7 rows) after: visual-flow merged (shares
      org/lifecycle/production.json and tools/website-flow.test.mjs)
  U03 flow-gates (6 rows) after: visual-flow merged (shares
      tools/lib/step-loop.mjs and org/step-record.json); usage-ledger merged
Wave 2: partial rules in the client path
  U09 cost-basis (6 rows) after: price-table (U08)
  U11 agent-text (5 rows) after: price-table (U08), since build-role.mjs shows
      prices
  U29 engine-rules (3 rows)
  U18 ads-guards (3 rows) after: connect-zernio (U20) for the webhook
  U22 competitor-data (5 rows)
  U23 site-check-core (5 rows)
  U19 ads-write-adapters (1 row) after: owner view on TikTok (4ic holds TikTok
      data)
  U20 connect-zernio (4 rows) after: owner call on Zernio account and Meta
      approval
  U30 app-screens (3 rows) after: gate
  U31 creator-signup (2 rows) after: gate; price-table (U08)
  U32 creator-jobs (1 row) after: creator-signup (U31)
  U10 org-checks (8 rows)
  U34 agency-loop-tests (4 rows)
Wave 3: text-only and other partial rules
  U12 logo-package (6 rows)
  U13 pack-validator (8 rows)
  U15 studio-craft (2 rows)
  U16 review-record (2 rows)
  U17 media-proofs (4 rows)
  U21 external-skills-deny (5 rows)
  U24 site-never-lint (5 rows)
  U25 site-rounds (4 rows)
  U27 conduct-checks (10 rows)
  U28 benchmark-records (12 rows)
  U33 standards-records (7 rows)

Total: 34 units.

## Left out

- Running workers: visual-flow (4ku, 4kv, 4kx, 4kz, 4lb, the 4ke website path),
  usage-ledger (4la), client-zero (4ky, with 4ei, 4ek, 4em).
- Search strands 4kw: merged. Only the public line name is open, as an owner
  call, in U07.
- 4hf: waits on the owner. Units that touch its subject: U02 (production.json
  and the fixed lifecycle), U01 (the fixed 5 day, 48 hour and 24 hour windows),
  U09 (intake closing), U18 (the 15 minute reply target). 4hf's own files,
  org/lifecycle/production.json and packages/engine/src/marketing/points.ts, are
  changed only by U02 (production.json); nothing here changes points.ts. Start
  the other units; hold the 4hf-shaped parts of U02, U01 and U18 until the owner
  answers.
- Closed rows (conduct, superseded, running) have no unit and are listed in
  gap-reconcile.md.

## Units

### U08 price-table

Rows: 4hj, 4ho, 4hq, 4hs, 4hz, 4gr, 4hp, 4fz, 4ch, 4hm
After: nothing

Files:
- org/prices.json (new)
- org/service-scope.json (new)
- tools/prices.test.mjs (new)
- packages/engine/src/marketing/proposal-price.ts
- packages/engine/tests/marketing/proposal.test.ts
- packages/contract/tests/marketing-product-ids.test.ts
- skills/costing-analyst/SKILL.md
- skills/costing-analyst/frameworks/service-costs.md
- tools/landed-scheduling-bundles.test.mjs
- skills/quality-reviewer/scripts/creator-price.mjs
- skills/quality-reviewer/scripts/creator-price.test.mjs

Proof (each must fail when the rule is broken):
- 4hj/4ho/4hq/4hs/4hz: org/prices.json holds 5,000 and 8,000 (packages), SEO and
  GEO 1,500, scheduling 800, paid ads with replies 3,000, logo and identity
  1,500, website 2,000, hosting 500 a year, extra card name 10; no VAT line; no
  email, no WhatsApp. The quote check refuses any other amount. Fails on a quote
  at x5 or x20 for these.
- 4gr: the costing pack no longer says x 20. Fails if the text or test still
  pins x 20.
- 4hp/4fz: a talent line is price x 1.2 for every talent type. Fails on the old
  UGC bands.
- 4ch: marketingProposalPrice has a caller and agrees with the plan multiplier
  for anything not in the table. Fails if they differ.
- 4hm: every service has a full-scope cost list. Fails if one lacks it.

Live scenario:
Quote a test social, a search and a website order through the real quote path;
check each total against the table and the margin flag at half the price.

### U05 client-questions

Rows: 4az, 4bp, 4bq, 4br, 4bm, 4o, 4h
After: nothing

Files:
- apps/web/src/app/client/questions/page.tsx
- apps/web/src/app/client/setup/page.tsx
- packages/contract/src/marketing-art-client-brief.ts
- packages/contract/src/marketing-product-client.ts
- packages/engine/src/marketing/brief-routes.ts
- packages/engine/src/marketing/brief-standing.ts
- packages/engine/src/marketing/expectation.ts
- packages/engine/tests/marketing/brief-routes.test.ts
- packages/engine/tests/marketing/expectation.test.ts
- packages/contract/tests/marketing-art-access-checklist.test.ts
- apps/web/tests/setup-screen.test.ts (new)

Proof (each must fail when the rule is broken):
- 4az/4br/4bq: no free-text question reaches a client. Every question is a
  straight-answer choice setting (offers, WhatsApp or platform, emirate or UAE,
  messages, comments). Fails if brief section 13 or the page asks free text.
- 4bp: the host refuses a question whose answer was read from the site, profiles
  or licence. Fails if one is asked.
- 4bm: Arabic content needs a recorded ground (existing Arabic posts, or the
  Consider Arabic box); otherwise the plan is English only. Fails if Arabic
  appears without a ground.
- 4o: each item on the set-up screen equals a line of the access checklist.
  Fails on any difference.
- 4h: the set-up page shows the expectation text. Fails if it is absent.

Live scenario:
Open the set-up screen as a test client in the running app; tick and leave the
five choices; run the intake on a real public business site and confirm no
question repeats what was read.

### U01 auth-and-signup

Rows: 4ft, 4fs, 4bs, 4im
After: nothing

Files:
- apps/web/src/server/supabase.ts
- apps/web/src/server/auth.ts
- apps/web/src/app/sign-in
- apps/web/src/app/sign-up
- apps/web/tests/auth.test.ts
- packages/marketing/tests/marketing/services/release-silence.test.ts
- packages/signup/src/gate.ts
- packages/signup/src/flow.ts
- packages/signup/src/settings.ts
- packages/signup/tests/proof.test.ts
- apps/web/tests/e2e/signup.test.ts
- apps/web/tests/sign-in-code.test.ts (new)
- packages/signup/tests/mobile-gate.test.ts (new)

Proof (each must fail when the rule is broken):
- 4ft: sign-in sends a one-time code, never a link; windows are 5 days, 48 h, 24
  h, 24 h. Fails if any email carries a link or a window differs.
- 4bs: sign-up refuses a missing mobile number. Fails if a sign-up without one
  is stored.
- 4im: only the operator mark opens the trial gate. Fails if any other flag
  opens it.

Live scenario:
Sign a fresh test client up on the running app with an email and mobile number;
read the real email; sign in with the code; leave a preview unanswered past its
window with a test clock and see the piece go out.

### U06 client-words

Rows: 4bo, 4bn, 4bh, 4ba
After: nothing

Files:
- packages/contract/src/marketing-art-agency-recommendation.ts
- packages/contract/tests/marketing-assessments.test.ts
- packages/contract/tests/marketing-hidden-names.test.ts
- packages/marketing/src/marketing/services/toolhost-prices.ts
- packages/marketing/src/marketing/services/toolhost-recommend.ts
- packages/engine/src/marketing/preflight-offers.ts
- apps/web/tests/client.test.ts
- apps/web/tests/client-words.test.ts (new)

Proof (each must fail when the rule is broken):
- 4bo: a recommendation with no total price per option is not shown. Fails if
  pricesToFollow: true is still accepted.
- 4bn/4bh: client screens, invoices and documents never carry model, provider,
  tool, agent-count, cost or machine-time words. Fails if any appears in a
  rendered screen.
- 4ba: copy and calendar pieces pass preflight-offers on submit. Fails if an
  unchecked offer is stored.

Live scenario:
Render every client screen and a quotation for a test client in the running app
and scan the output; submit a calendar with a false offer through
artifact_submit and see it refused.

### U07 service-names

Rows: 4dz, 4ip, 4kw, 4gj, 4gk, 4dv, 4du
After: owner call on the search line name (see reconcile)

Files:
- org/services.json
- packages/contract/src/marketing-product.ts
- apps/web/src/messages/en.json
- apps/web/src/components/client/seo-geo-note.tsx
- apps/web/tests/plain-words.test.ts
- tools/services.test.mjs
- apps/web/tests/brand.test.ts (new)

Proof (each must fail when the rule is broken):
- 4dz: the three service names and their Arabic names match the ledger text in
  the contract, services data and messages. Fails on any difference.
- 4ip/4kw: the search line is named as the owner decides; client words never say
  AI search. Fails if the old name appears.
- 4gj/4gk: the service list holds UGC content, website design, SEO, logo and
  brand identity, business kit, and social media with ads. Fails if one is
  missing.
- 4dv: each service has an approval route in org/services.json. Fails if one has
  none.
- 4du: the app brand string is the agreed product name in every message file.
  Fails otherwise.

Live scenario:
Open the dashboard in the running app in English and Arabic as a test client;
list the services shown and compare them with the ledger list.

### U04 picture-routes

Rows: 4jw, 4jy
After: visual-flow merged (shares tools/check-picture-plan.mjs)

Files:
- packages/marketing/src/marketing/services/make-routes.ts
- packages/marketing/tests/marketing/services/site-imagery-route.test.ts
- tools/check-picture-plan.mjs
- tools/check-picture-plan.test.mjs

Proof (each must fail when the rule is broken):
- 4jw: the site-imagery row names Nano Banana 3, not GPT Image 2.6. Fails if the
  row names any other model.
- 4jy: media_make for a website picture refuses a plan that fails
  check-picture-plan. Fails if a bad plan reaches the model call.

Live scenario:
Call media_make for a site picture with a good and a bad plan on a dry-run
adapter, then once live under the 25-picture cap; check the model named in the
call record.

### U26 site-v2

Rows: 4kl, 4ih, 4ii, 4il, 4ir, 4is
After: client-zero (4ky) may rebuild the site

Files:
- site-v2/src/content/en.js
- site-v2/src/content/ar.js
- site-v2/src/content/products.js
- site-v2/src/render/footer.js
- site-v2/scripts/render.mjs
- site-v2/tests/site.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4kl: a contact page and form exist in both languages, terms and privacy exist,
  no AI in copy, every link leads to a page.
- 4ih/4ir: products are the eight listed with live flags and no HR product.
- 4is: a coming-soon card is name and mark only. Fails if it has a, button or
  text.
- 4il: Marketing leads to its home and the others to contact.
- 4ii: the footer carries the licence line in both languages, prices carry no
  VAT (4io).

Live scenario:
Build and open the site in a real browser at phone and desktop width; click
every link.

### U14 media-guards

Rows: 4fj, 4cj, 4dl, 4as, 4da, 4bt, 4fb
After: usage-ledger merged (4bt); owner confirmation opens the gate (4fj)

Files:
- packages/media-gen/src/route-guard.ts
- packages/media-gen/tests/route-guard.test.ts
- packages/media-gen/src/first-shot.ts
- packages/media-gen/tests/first-shot.test.ts
- packages/media-gen/src/film-plan.ts
- packages/media-gen/src/prompt-lint.ts
- tools/landed-film-producer.test.mjs
- tools/landed-generation-specialist.test.mjs
- org/gate.json (new)
- org/provider-clearance.json (new)
- tools/secret-scan.test.mjs (new)
- tools/heldout-leak.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4fj: with the gate closed, every paid generation for a test or client is
  refused. Fails if one runs. The gate is closed until the owner opens it.
- 4cj: a client job on a provider not cleared is refused (Higgsfield cleared by
  4ck).
- 4dl: a key pattern in any tracked file fails the secret scan.
- 4as: a prompt naming a known character or studio property is refused.
- 4da: a film plan carries a product reference.
- 4bt: a paid job with no client brief id is refused.
- 4fb: no held-out exam text appears in any pack.

Live scenario:
Call the real route with the gate closed, with an uncleared provider and with no
brief id; each must refuse before any paid call; check the account balance did
not move.

### U02 lifecycle-data

Rows: 4y, 4he, 4jq, 4jr, 4kp, 4kq, 4ib
After: visual-flow merged (shares org/lifecycle/production.json and
tools/website-flow.test.mjs)

Files:
- org/lifecycle/production.json
- org/lifecycle/onboarding.json
- org/lifecycle/strategy.json
- tools/website-flow.test.mjs
- tools/waived.test.mjs
- packages/site-deploy/src/form.ts
- tools/lifecycle-order.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4y: a video deliverable has clientApproval always and no waivedBy. Fails if a
  standing release can waive it (the 4ft silence rule still applies at the
  preview).
- 4he: a quotation is refused until its prerequisites (business read, rivals,
  packages) are in the lifecycle. Fails if the proposal step has none.
- 4jq/4jr: the website order asks for theme, layout and payment needs and shows
  picture mock-ups before a build step. Fails if the step is missing or out of
  order.
- 4kp/4kq: order is concept, prompt, picture, design, then animation concepts
  approved by the creative director. Fails if a step is skipped or reordered.
- 4ib: our launch needs a website-launch approval. Fails if launch has none.

Live scenario:
Run the real lifecycle tool on a test website order and on a test video order;
confirm the flow refuses each skipped step and that the video waits for client
approval with a standing release present.

### U03 flow-gates

Rows: 4kh, 4jz, 4kc, 4ka, 4it, 4ik
After: visual-flow merged (shares tools/lib/step-loop.mjs and
org/step-record.json); usage-ledger merged

Files:
- org/order-file.json
- org/step-record.json
- tools/lib/step-loop.mjs
- tools/lib/business-read.mjs
- tools/gemini-review.mjs
- tools/gemini-review.test.mjs
- packages/media-gen/src/gemini-review.ts
- packages/media-gen/tests/gemini-review.test.ts
- packages/contract/src/marketing-product-job.ts
- tools/lessons-export.test.mjs
- tools/flow-gates.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4kh: a step starts only with an order-file version in its record. Fails if a
  step starts with none.
- 4jz: no production artifact without a signed business read. Fails on an
  unsigned or stale read.
- 4kc: a creative judgement needs a gemini-review file in its step record. Fails
  if the file is absent.
- 4ka: every recommendation names the recommending agent. Fails if the lead is
  named.
- 4it: patch rounds are logged and the step is flagged past two. Fails on a
  third unflagged patch.
- 4ik: a question about copy or design choice is flagged as an owner-choice
  question and refused. Fails if one is sent to the owner.

Live scenario:
Run a test website order through the step loop with the real agents: start a
step with no order file, then with a stale one, then a signed one; confirm each
refusal and the filed record.

### U09 cost-basis

Rows: 4fx, 4fu, 4de, 4df, 4hi, 4gg
After: price-table (U08)

Files:
- packages/spec-cost/src/shots.ts
- packages/spec-cost/src/sheet.ts
- packages/spec-cost/src/lines.ts
- packages/spec-cost/tests/spec-cost.test.ts
- packages/engine/src/marketing/cost-parts.ts
- packages/engine/tests/marketing/cost-parts.test.ts
- packages/media-gen/src/takes-rate.ts
- packages/marketing/tests/marketing/services/sampling.test.ts
- packages/marketing/tests/marketing/services/billing-order.test.ts
- packages/marketing/tests/marketing/services/intake-guard.test.ts
- org/packages.json (new)

Proof (each must fail when the rule is broken):
- 4fx: the quote is built from the production plan call by call. Fails if a plan
  is priced by seconds times a rate.
- 4fu: the intake cannot close with a required document or answer missing. Fails
  if it closes incomplete.
- 4de: attempts are capped at one over 0.9 per line. Fails above the cap.
- 4df: one generation per piece for every platform. Fails if two are costed.
- 4hi: packages 1 and 2 are org data costed on the dearest model. Fails on any
  other model.
- 4gg: no revision line in the sheet. Fails if one appears.

Live scenario:
Run the real intake and costing on a test brief with the real agents; compare
the sheet with a hand calculation from the day's price table.

### U11 agent-text

Rows: 4gh, 4gi, 4gm, 4je, 4ja
After: price-table (U08), since build-role.mjs shows prices

Files:
- tools/lib/build-role.mjs
- tools/build-agents.test.mjs
- tools/landed-quality-reviewer.test.mjs
- packages/marketing/tests/marketing/services/intake-licence.test.ts
- apps/web/tests/connect.test.ts
- packages/runner/tests/runner.test.ts
- org/role-notes.json
- skills/web-developer/SKILL.md
- agents/web-developer/agent.md

Proof (each must fail when the rule is broken):
- 4gh: no agent text refuses work because it is outside the licence. Fails on
  that phrase.
- 4gi: no agent text sends a matter to the owner. Fails on a stale phrase.
- 4gm: every pack that asks for access says one Connect button, never add a
  partner. Fails on the old wording.
- 4je: every tool a pack names exists in the agent's tools. Fails on a missing
  one.
- 4ja: every owner rule id of the web agent appears in its agent file. Fails on
  a missing id.

Live scenario:
Regenerate agents, ping the web developer and the account manager with a
licence-outside-scope request; see no refusal and no escalation.

### U29 engine-rules

Rows: 4c, 4d, 4i
After: nothing

Files:
- packages/engine/src/marketing/scope.ts
- packages/engine/tests/marketing/scope.test.ts
- packages/engine/src/marketing/right-size.ts
- packages/engine/tests/marketing/right-size.test.ts
- packages/marketing/src/marketing/services/toolhost-render-ledger.ts
- packages/engine/tests/marketing/round2.test.ts

Proof (each must fail when the rule is broken):
- 4c: shoppable content with no linked catalogue is out of scope.
- 4d: the payments port refuses a charge for ad spend.
- 4i: rightSize is computed in the render ledger; a mismatch is refused.

Live scenario:
Submit a shoppable order with no catalogue, a charge for ad spend and a
wrong-size render.

### U18 ads-guards

Rows: 4hb, 4hn, 4hr
After: connect-zernio (U20) for the webhook

Files:
- org/release-policy/never.json
- skills/ppc-specialist/scripts/platform-flag.mjs
- skills/ppc-specialist/scripts/check-meta-build.test.mjs
- packages/engine/src/marketing/flags-routes.ts
- packages/engine/src/marketing/spend-watch.ts
- packages/contract/src/marketing-art-service-plan.ts
- packages/connect-meta/src/dm-ops.ts
- packages/connect-meta/tests/reply-loop.test.ts (new)

Proof (each must fail when the rule is broken):
- 4hb: a property ad with no permit number and QR code is held, organic posts
  included. Fails if one passes.
- 4hn: spend above the monthly figure stored at intake is refused. Fails on one
  unit over.
- 4hr: an inbound comment is answered within 15 minutes and never answers its
  own reply. Fails on a loop or a late answer.

Live scenario:
Send a test comment and a test DM to a sandbox page; check the agent's reply and
its time; then send the reply back and see no second answer.

### U22 competitor-data

Rows: 4aw, 4bu, 4hl, 4bc, 4q
After: nothing

Files:
- packages/ig-study/tests/study-limit.test.ts
- packages/public-provider/tests/provider.test.ts
- packages/public-provider/src/endpoints.ts
- tools/lib/rivals.mjs
- tools/rivals.test.mjs
- org/category-rivals.json
- packages/field-library/tests/library.test.ts

Proof (each must fail when the rule is broken):
- 4aw/4q: a platform scraper is on a deny list. Fails if added.
- 4bu: Apify is in a dependency deny check. Fails if it returns.
- 4hl: every sector has a stored study, legal per emirate.
- 4bc: no category id is a bare sector.

Live scenario:
Run the rivals tool for one sector and read the stored study.

### U23 site-check-core

Rows: 4in, 4gv, 4jg, 4el, 4iq
After: nothing

Files:
- packages/site-check/src/bar/checks.mjs
- packages/site-check/src/bar/index.mjs
- tools/site-bar-check.test.mjs
- tools/site-bar-check-page.test.mjs
- tools/landed-web-w1.test.mjs
- skills/web-developer/checklists/minimum-bar.md

Proof (each must fail when the rule is broken):
- 4in: a brand page without a canvas fails.
- 4gv: no static fallback for reduced motion fails.
- 4jg: pure black or white, a preloader or a cursor fails.
- 4el: site_check runs before release.
- 4iq: the cold-review score is a gate on website-build.

Live scenario:
Run site_check on a real built page and on one with each fault.

### U19 ads-write-adapters

Rows: 4n
After: owner view on TikTok (4ic holds TikTok data)

Files:
- packages/connect-linkedin/src
- packages/connect-linkedin/tests/ads-read.test.ts
- packages/connect-snapchat/src
- packages/contract/tests/marketing-tools.test.ts
- packages/connect-linkedin/tests/ads-write.test.ts (new)
- packages/connect-snapchat/tests/ads-write.test.ts (new)

Proof (each must fail when the rule is broken):
- 4n: LinkedIn and Snapchat can build a campaign in full (objective to bids) on
  a sandbox. Fails if only a daily budget is set. TikTok is stated as a limit
  until the owner lifts 4ic.

Live scenario:
Build a test campaign on each sandbox account and read it back.

### U20 connect-zernio

Rows: 4go, 4gn, 4l, 4gq
After: owner call on Zernio account and Meta approval

Files:
- docs/plan/app-connect.md
- skills/zernio/SKILL.md
- packages/contract/src/marketing-product-connection.ts
- packages/piece-post/tests/post.test.ts
- tools/landed-t1.test.mjs
- packages/connect-zernio/src/index.ts (new)
- packages/connect-zernio/tests/connect.test.ts (new)
- tools/zernio-scope.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4go/4gn: a Connect button flow through Zernio returns a connection record.
  Fails if the record is missing.
- 4l: the scheduling way-in is never used for boosting. Fails if it is.
- 4gq: the posting scope is posting only. Fails on any wider right.

Live scenario:
Connect a test account through Zernio, schedule one post at a UAE peak hour, and
read it back.

### U30 app-screens

Rows: 4v, 4gl, 4ej
After: gate

Files:
- apps/web/src/app/client/orders
- packages/contract/tests/marketing-product-kept.test.ts
- packages/vector-kit/tests/wordmark.test.ts
- apps/web/src/app/client/library/page.tsx (new)
- apps/web/tests/library.test.ts (new)

Proof (each must fail when the rule is broken):
- 4v: the library lists kept pieces by month, platform and kind.
- 4gl: a paid content package downloads as one zip.
- 4ej: the app wordmark is the agreed one.

Live scenario:
Pay a test content order and download the zip in the running app.

### U31 creator-signup

Rows: 4ga, 4gc
After: gate; price-table (U08)

Files:
- packages/creators/src (new)
- packages/creators/tests (new)
- apps/web/src/app/creators (new)

Proof (each must fail when the rule is broken):
- 4ga/4gc: sign-up needs age 18 or over, advertiser permit, IBAN, prices; bands
  are computed; 20% or x 1.2 per 4hp.

Live scenario:
Sign a test creator and a test shooter up and list them to a test client.

### U32 creator-jobs

Rows: 4gb
After: creator-signup (U31)

Files:
- packages/creators/src/jobs (new)
- packages/creators/tests/jobs.test.ts (new)

Proof (each must fail when the rule is broken):
- 4gb: the chat hides phone numbers, emails and links; the 3-day refund, warning
  and ban clocks run on UAE working days.

Live scenario:
Run a job with test creators through every clock.

### U10 org-checks

Rows: 4e, 4hg, 4cc, 4by, 4en, 4eo, 4gt, 4bx
After: nothing

Files:
- tools/check-org.mjs
- tools/check-org.test.mjs
- org/packs.json
- org/runtime.json
- tools/lib/completeness.mjs
- tools/skill-matrix.test.mjs
- docs/standards/skill-matrix-app.md
- docs/standards/skill-matrix-web.md
- docs/assessment/bars/film-producer.md (new)
- docs/assessment/bars/logo-designer.md (new)
- docs/assessment/bars/business-kit-designer.md (new)

Proof (each must fail when the rule is broken):
- 4e: the video-editing pack is attached to the four named agents. Fails if
  detached.
- 4hg: the Opus set equals the managing director plus the three prompt writers.
  Fails on any other.
- 4cc: every org agent has a bars file. Fails for the three that lack one.
- 4by/4en/4eo/4gt: a matrix row marked built needs a dated run file; each gap
  links to an eval. Fails on a built row without a run.
- 4bx: each provider adapter has a pack. Fails if one has none.

Live scenario:
Run check-org on a copy with a pack detached, an agent on Opus, and a bar file
removed; each must fail, then pass on main.

### U34 agency-loop-tests

Rows: 4gd, 4ez, 4dr, 4fq
After: nothing

Files:
- packages/e2e-agency/tests/agency.test.ts
- packages/social-chain/tests/chain.test.ts
- packages/social-chain/tests/stops.test.ts
- packages/marketing/tests/marketing/services/mt1-meeting.test.ts
- tools/landed-g4.test.mjs
- tools/uae-only.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4gd: approvals resolve in the agency loop. 4ez: the social chain is wired into
  the host. 4dr: the standing rhythm runs. 4fq: no non-UAE law, calendar,
  regulator, market or dialect in any pack, agent or exam. Each fails on a
  planted fault.

Live scenario:
Run the end-to-end agency loop with the real agents on a test client and plant a
non-UAE term in a pack.

### U12 logo-package

Rows: 4ht, 4hu, 4hv, 4hw, 4ed, 4ee
After: nothing

Files:
- skills/logo-designer/playbooks/hand-over.md
- skills/business-kit-designer/library
- skills/business-kit-designer/sources.md
- org/logo-package.json (new)
- tools/logo-package.test.mjs (new)
- tools/kit-library.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4ht-4hv: the logo package lists cards (three names, asked details), a stamp in
  blue and black, with each step an artifact. Fails if a step or file is
  missing.
- 4hw: every playbook has a what-the-client-must-give list; no stamp without a
  licence copy. Fails on a missing list.
- 4ed/4ee: the library holds descriptions and links, no image files. Fails on
  any image.

Live scenario:
Order a logo package for a test business with the real agents; confirm they ask
for the licence, draft the cards and deliver both stamps.

### U13 pack-validator

Rows: 3f, 3g, 3j, 3m, 3n, 4gx, 4s, 4gs
After: nothing

Files:
- tools/validate-pack.mjs
- tools/validate-pack.test.mjs
- tools/lib/structure.mjs
- tools/lib/citations.mjs
- tools/lib/sources.mjs
- tools/lib/evals.mjs
- tools/lib/words.mjs
- docs/standards/knowledge-pack.md
- docs/standards/fixture-clients.md
- tools/fixture-clients.test.mjs (new)

Proof (each must fail when the rule is broken):
- 3f: validate-pack --all fails for a missing shared pack. Fails if exit stays
  0.
- 3g: a limit, price or law number with no source or judgement tag fails the
  lint.
- 3j: a pack that acts alone has an Acting alone section. Fails if absent.
- 3m: the five defined words are used as defined. Fails on a misuse.
- 3n: pack examples use the fixture-client figures. Fails on any other.
- 4gx: a technique line needs fits and misfit lines.
- 4s: media packs need ten worked decisions (raise MIN_SCENARIOS).
- 4gs: evals ask for practicals, not hands-on tests.

Live scenario:
Run validate-pack --all on main and on copies with each fault planted; each must
fail and main must pass.

### U15 studio-craft

Rows: 4ae, 4ai
After: nothing

Files:
- packages/studio/src/components/lowerthird.ts
- packages/studio/src/components/textmask.ts
- packages/studio/tests/contrast.test.ts
- packages/studio/tests/layout-check.test.ts
- packages/studio/tests/core/settle.test.ts
- packages/studio/tests/families/finish/optics.test.ts
- packages/studio/tests/families/finish/grade.test.ts
- packages/edit/tests/blender.test.ts

Proof (each must fail when the rule is broken):
- 4ai: no component lays a plate over a picture. Fails on a plate prop in the
  catalogue.
- 4ae: a finished piece without depth of field and motion blur fails the finish
  check.

Live scenario:
Render a real lower-third and a falling-object clip; scan frames for a plate and
for blur.

### U16 review-record

Rows: 4x, 4ad
After: nothing

Files:
- packages/contract/src/marketing-art-review-decision-release.ts
- packages/contract/tests/marketing-art-review-decision.test.ts
- packages/site-workspace/tests/allowlist.test.ts
- packages/studio/tests/families.test.ts

Proof (each must fail when the rule is broken):
- 4x: each of the six practical tests has a dated run file. Fails on a missing
  file.
- 4ad: a review decision names five reference companies. Fails with fewer.

Live scenario:
File a review decision for a real test piece through the contract with four
references (refused) and five (accepted).

### U17 media-proofs

Rows: 4ar, 4bv, 4dh, 4do
After: nothing

Files:
- packages/reader-panel/tests/blind.test.ts
- packages/media-gen/tests/settings.test.ts
- packages/media-gen/src/hf-tool-index.ts
- packages/media-gen/tests/hf-tool.test.ts
- skills/generation-specialist/library/m9/tools-outside-the-route.md
- packages/edit-remote/tests/remote.test.ts
- tools/media-proofs.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4ar: a dated blind test exists per kind of media. Fails on a missing or old
  one.
- 4bv: one proof file per film type. Fails on a missing type.
- 4dh: the index covers every Higgsfield tool listed.
- 4do: no Topaz study file remains.

Live scenario:
Run the blind-test reader on two real pictures and file the dated record.

### U21 external-skills-deny

Rows: 4ev, 4ef-c, 4et, 4aj, 4gw
After: nothing

Files:
- org/external-deny.json
- tools/check-external-skills.mjs
- tools/check-external-skills.test.mjs
- org/external-skills.json
- packages/web-read/tests/read.test.ts
- packages/runner/tests/packs.test.ts
- tools/pack-session-skill.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4ev/4ef-c/4et: each denied host and tool fails the check. Fails if one is
  allowed.
- 4aj: a hand edit by the lead is stamped in the run record.
- 4gw: a pack line that names a session skill fails.

Live scenario:
Try to read a denied host and install a denied skill through the real tools.

### U24 site-never-lint

Rows: 4ix, 4iy, 4jb, 4jh, 4if
After: nothing

Files:
- packages/site-check/src/never.ts
- packages/site-check/tests/never.test.ts
- skills/web-developer/checklists/anti-patterns.md
- skills/web-developer/checklists/master-guide-3.md
- docs/briefs/site-v3-client/palette.css

Proof (each must fail when the rule is broken):
- 4ix/4iy/4jb: grids, SVG-only imagery, mock browsers and card grids fail.
- 4jh: Learn more and Click here fail.
- 4if: a colour outside palette.css fails.

Live scenario:
Run never on a real page with each fault.

### U25 site-rounds

Rows: 4ji, 4jn, 4iv, 4iw
After: nothing

Files:
- packages/site-workspace/src/service.ts
- packages/site-check/src/frames.ts
- skills/web-developer/library/bar/showcase-study.md
- lab/cap-shaders/README.md
- lab/premium-bar

Proof (each must fail when the rule is broken):
- 4ji: rounds and grade are recorded and a premium grade under 3 is refused.
- 4jn: each manual rule maps to a pack line (coverage table).
- 4iv/4iw: each lab/cap-* has a reference-pair file.

Live scenario:
Run a real round and file it.

### U27 conduct-checks

Rows: 1a, 4ge, 4fn, 4bw, 4kg, 3c, 4af, 4bj, 4bb, 4aq
After: nothing

Files:
- tools/check-briefs.mjs (new)
- tools/check-briefs.test.mjs (new)
- .claude/settings.json (new)
- tools/public-safety.test.mjs (new)
- tools/run-files.test.mjs (new)
- .github/workflows/check.yml
- docs/plan/stronger-than-any-agency.md

Proof (each must fail when the rule is broken):
- 1a/4ge/4fn: a brief with no ROLE: WORKER line, branch or report target fails;
  a brief naming Opus fails.
- 4bw: a hook blocks lead edits outside LEDGER, HANDOVER and briefs.
- 3c/4af/4bj/4bb: key patterns or a client name fail the public scan.
- 4kg: each landed test names an existing lab run file.
- 4aq: no outside workflow tool in any package.json.

Live scenario:
Write a bad brief, a file with a key pattern and a lead edit; each must be
refused.

### U28 benchmark-records

Rows: 4cp, 4cr, 4cs, 4ct, 4cv, 4cq, 4cy, 4cz, 4di, 4cm, 4cn, 4cg
After: nothing

Files:
- docs/benchmarks/routes
- docs/briefs/benchmarks.md
- docs/briefs/enterprise-readiness.md
- docs/briefs/production-quality.md
- docs/assessment/production/test-plan.md
- skills/quality-reviewer/checklists/set-consistency.md
- skills/taste/SKILL.md
- packages/marketing/tests/marketing/services/lesson-loop.test.ts
- tools/benchmarks.test.mjs (new)

Proof (each must fail when the rule is broken):
- 4cp: the taste pack cites the 25 accounts. 4cr/4ct: a report exists per
  studied post and is kept. 4cs: the set-consistency checklist pins the
  no-fee-benchmark line. 4cv: field coverage lists each uncovered field.
  4cq/4cz/4di/4cy: the launch switch is tied to routes and a proof spend
  ceiling. 4cm: judge rubrics hold the quality-of-work line. 4cn: the test
  client allow-list holds only the owner's site. 4cg: client work is refused
  while the owner-site flag is off. Each fails when its record is removed.

Live scenario:
Run the checks on main and on a copy with each record removed; for 4cg start a
client run with the flag off and see the refusal.

### U33 standards-records

Rows: 1b, 4t, 4bd, 4dd, 4dg, 4ex, 4fy
After: nothing

Files:
- packages/eval-run/package.json
- docs/standards/quality-bar.md
- docs/plan/phases.md
- docs/briefs/course-upgrade.md
- docs/briefs/build-in-code.md
- evals/client-onboarding/rubric-4fy.md
- tools/standards-records.test.mjs (new)

Proof (each must fail when the rule is broken):
- 1b/4t: each pack has a dated graded run over a floor. 4bd: each phase has a
  proof record. 4dd: no course material appears in a pack. 4dg: each built tool
  maps to a package. 4ex: each agent has an exam paper. 4fy: a recorded intake
  eval exists for a non-marketer client. Each fails when its record is removed.

Live scenario:
Grade one pack with the real eval runner and file the dated run; remove it and
see the check fail.

