# Services removal: the list (part 1, nothing deleted)

Base: `claude/w-org-23`, read beside `claude/w-closed-loop` (LEDGER 5di).
The five: website; logo and identity; social media content; search; paid
ads management. File counts are tracked files that match the item, without
`org/acceptance/` and `lab/`. They leave out shared files that only mention
it (registries, pool, generated JSON), which part 2 edits or rebuilds.

## Goes

### Email and messaging service and its documents

- Files: 13 (packages/contract 12, org/intake 1).
- Used by: services.json, lifecycle rows, recommendation, win plan, the
  learning and report needs; intake questions.
- Mark: goes. No email marketing (5di). Already switched off; lifecycle-*.ts
  in the engine is the document lifecycle and is NOT part of this.

### crm-email pack and its exam

- Files: 143 (skills/crm-email 114, evals/crm-email 29).
- Used by: packs.json, pack-services, cro-specialist seat, knowledge pool and
  maps.
- Mark: goes. Serves only email and messaging.

### Campaign email sender and email builder

- Files: 49 (packages/connect-email 32, packages/email-build 17).
- Used by: connect-email: host-prod vendors.ts and ledger.ts, site-forms
  inbox.ts. email-build: no runtime import; arabic-scope, landed-g6 tests.
- Mark: goes. Marketing mail. Order mail is host-prod mail transport and
  stays. Part 2 must give the website form inbox a plain sender first.

### WhatsApp marketing connector

- Files: 23 (packages/connect-whatsapp 23).
- Used by: host-prod vendors.ts and ledger.ts only; no step sends with it.
- Mark: goes. Template sends to consent lists are messaging marketing.

### Conversion: service, three documents, CRO intake

- Files: 12 (packages/contract 11, org/intake 1).
- Used by: services.json; needs of landing-page-build and qa-report (the start
  gate ignores out-of-scope needs, gates.ts:399); recommendation.
- Mark: goes. Conversion is not one of the five. Already switched off.

### cro-specialist pack and exam (less the kept part), cro pack

- Files: 172 (skills/cro-specialist 134, evals/cro-specialist 33,
  skills/external 5). 19 of these are kept (below), so 153 go.
- Used by: org.json seat, packs.json, pack-services, pool.
- Mark: goes. Except the files kept in the Conversion Specialist section
  below. The exam is rewritten for the new job.

### A/B test maths

- Files: 19 (packages/experiment-stats 19).
- Used by: No runtime import; landed-j8 test and pack script gates.
- Mark: goes. Serves conversion only.

### UGC: orders, chat, clocks, billing, contract

- Files: 12 (packages/engine 5, packages/marketing 5, packages/contract 2).
- Used by: contract index, marketing collections, route "ugc".
- Mark: goes. Not a service.

### Talent sign-up (UGC, photography, videography)

- Files: 16 (apps/web 13, packages/contract 2, packages/signup 1).
- Used by: /join pages, proposal-price.ts talent lines, service-chats.
- Mark: goes. Not a service. Also goes: ugc, photography, videography rows of
  service-chats.json and the LATER rule in change-rules.ts.

### Agency-only documents

- Files: 34 (packages/contract 34).
- Used by: services.json "agency-only", org.json onboarding stage, needs of
  agency-recommendation, project-plan, work-request, client-brief.
- Mark: goes. No client has them. Price comes from prices.json, not the cost
  model. Part 2 must rewrite those needs.

### Standalone service plan and update

- Files: 7 (packages/contract 7).
- Used by: services.json "standalone" (never available), needs of
  request-routing.
- Mark: goes. No such sold service; each of the five has its own flow.

### Company profile parts of the business kit

- Files: 4 (packages/business-kit 4).
- Used by: business-kit kit.ts, docx-out.ts, kit-html.ts; route "profile";
  service order route "profile"; billing-order TITLE.
- Mark: goes. Not one of the five. tpl-sheets and docx-out also make the
  letterhead: edit them, delete only the profile parts.

### Signage and vehicle flats

- Files: 3 (packages/brand-kit 3).
- Used by: kit-extra.ts, file-matrix.ts, guide pages.
- Mark: goes. Not in the listed identity items.

## Not sure

### Brochure and signage as words

- Files: 1 (apps/web 1).
- Used by: order thread: spots a request for more work.
- Mark: not sure. It only recognises extra asks (menu, flyer, brochure,
  signage, app). Keep: it guards against free work. The en.json "Company
  profile" upload is a client file we read, not a product: keep.

### out-of-home pack and exam

- Files: 22 (skills/out-of-home 18, evals/out-of-home 4).
- Used by: paid seats through pack-services (paid, paid-social, paid-search).
- Mark: not sure. Billboards are not managing ads on an account. Recommend:
  goes.

### app-marketing pack and exam

- Files: 26 (skills/app-marketing 18, evals/app-marketing 8).
- Used by: social, paid and search seats.
- Mark: not sure. App promotion can sit inside paid ads and social. Lead to
  say.

### costing pack and exam

- Files: 132 (skills/costing 113, evals/costing 19).
- Used by: project-manager; template is cost-model.
- Mark: not sure. Its document goes; its cost arithmetic may still feed
  prices.

### Booking on a client website

- Files: 25 (packages/site-booking 23, packages/host-prod 2).
- Used by: host-prod commerce doors, page-templates, website intake question.
- Mark: not sure. Part of a website, or a sixth thing? Recommend: stays with
  website.

### Shop on a client website

- Files: 48 (packages/site-shop 30, packages/host-prod 18).
- Used by: host-prod commerce doors, page-templates, website intake.
- Mark: not sure. Same question. It is UAE-only and holds no card data.

### Shopify store connector

- Files: 21 (packages/connect-shopify 21).
- Used by: No runtime import.
- Mark: not sure. Could serve website shop or shop catalogue ads; today
  nothing calls it.

### Proof sites (cafe, clinic, gpu, law, scroll)

- Files: 163 (packages/proof-cafe 47, packages/proof-law 41,
  packages/proof-clinic 34, packages/proof-gpu 24, packages/proof-scroll 17).
- Used by: No runtime import; arabic-scope and weak-tests lists.
- Mark: not sure. Demo sites for invented firms: website craft, not a service.
  Nothing sells or orders them. Recommend: goes, unless the website bar uses
  them.

### Client SDK

- Files: 23 (packages/client-sdk 23).
- Used by: No import; generated from client-api for a mobile app.
- Mark: not sure. client-api stays; a mobile app is not one of the five but
  may be the platform link. Lead to say.

### Old bundle routes

- Files: 0 (only shared files).
- Used by: Routes content, scheduling, campaigns, all-in-one,
  all-in-one-plus-rework: MARKETING_ROUTES in marketing-product.ts and
  services.json routes; all unavailable.
- Mark: not sure. Combinations of the five under other names. Recommend: goes.
  Route "profile" and "ugc" go. No files of their own.

### CLV and marketing mix model

- Files: 49 (packages/clv 25, packages/mix-model 24).
- Used by: No runtime import.
- Mark: not sure. Client revenue modelling; none of the five calls it.
  Recommend: goes.

### Client CRM connector

- Files: 34 (packages/connect-crm 34).
- Used by: site-forms ports (a form enquiry into the client CRM).
- Mark: not sure. Klaviyo list and flow reading is email: that part goes. Not
  sure only for the lead write a website form needs.

## Stays

### Conversion events and attribution

- Files: 28 (packages/conversions 16, packages/attribution 12).
- Used by: worker-service ads-roi.ts.
- Mark: stays. Paid ads: return on ad spend.

### Listening checks and pack

- Files: 35 (skills/social-listening 18, packages/listening 12,
  evals/social-listening 5).
- Used by: worker-service ads-listen.ts.
- Mark: stays. Paid ads: brand listening.

### Crisis watch and ad comments

- Files: 9 (packages/worker-service 9).
- Used by: ads flow.
- Mark: stays. Paid ads: comments, messages, crisis.

### Catalogue feed rewrite and checks

- Files: 27 (packages/feed-opt 23, packages/engine 4).
- Used by: engine feed check; feed-opt has no caller yet.
- Mark: stays. Paid ads: shop catalogue ads.

### Ad report and campaign records

- Files: 20 (packages/ad-report 18, packages/contract 1, packages/marketing
  1).
- Used by: worker-service tests, social-winners.
- Mark: stays. Paid ads.

### Shop reader, package plan, social chain

- Files: 66 (packages/shop-read 25, packages/social-chain 24,
  packages/package-plan 17).
- Used by: social content step 1.
- Mark: stays. Social content: reads the client site.

### Business kit and its pack

- Files: 275 (packages/business-kit 128, skills/business-kit 126,
  evals/business-kit 21).
- Used by: logo order.
- Mark: stays. Logo and identity. Less the profile parts above.

### Order mail and notices

- Files: 20 (packages/notify 18, packages/host-prod 2).
- Used by: all orders.
- Mark: stays. Receipts, previews, reminders (serves all five).

### Client API and our own delivery record

- Files: 17 (packages/client-api 16, packages/contract 1).
- Used by: apps/web.
- Mark: stays. Every service; marketing-product-crm is the website delivery
  record.

### Website editing connectors and domains

- Files: 141 (packages/domain-connect 111, packages/connect-wordpress 30).
- Used by: site flow.
- Mark: stays. Website and search.

### Out-of-scope gate and email ban test

- Files: 2 (tools/lib 1, tools 1).
- Used by: npm run check.
- Mark: stays. Part 2 replaces it with the five-services test.

## Agents: documents still made once the marked things are gone

From `org/artifacts.json` (producer) minus the four switched-off
services. "Not sure" items own no document, so they do not change this.

- managing-director: NONE. Loses: proposal-draft, proposal, agency-scorecard.
- account-manager: agency-recommendation, work-request, request-routing,
  website-brief, website-motion-choice, client-update, escalation. Loses:
  account-plan.
- client-onboarding: client-brief, access-checklist, onboarding-pack.
- marketing-strategist: win-plan, research-dossier, competitor-watch,
  marketing-strategy, roadmap-90d, content-pillars.
- project-manager: project-plan, status-report, task-log, website-launch,
  meeting-notes. Loses: cost-model, service-plan, service-update.
- operations-manager: usage-report, sop. Loses:
  security-questionnaire-answers, resource-confirmation, ops-review.
- creative-director: brand-guidelines, creative-direction, creative-brief,
  review-decision, website-concept, concept-cards, council-record.
- copywriter: assessment-copy, copy-deliverable, website-copy.
- graphic-designer: assessment-design, design-deliverable, website-design.
- arabic-editor: arabic-brand-sheet, assessment-arabic.
- gulf-reader: NONE.
- social-media-manager: assessment-social, content-calendar, trend-watch,
  video-brief, community-rules, publishing-log, engagement-log, social-report.
- performance-lead: budget-allocation, optimisation-plan.
- seo-specialist: assessment-search, seo-audit, keyword-map, seo-change-set,
  ranking-report.
- ppc-specialist: assessment-paid, paid-media-plan, campaign-build,
  paid-report.
- cro-specialist: cro-audit. Loses: assessment-conversion,
  assessment-lifecycle, experiment-plan, landing-page-spec, lifecycle-map,
  lifecycle-report.
- web-developer: assessment-website, landing-page-build, qa-report,
  website-motion, website-build.
- marketing-analyst: measurement-plan, learning-log, performance-dashboard,
  performance-report, client-report. Loses: effectiveness-case.
- generation-specialist: generation-plan, card-preview, concept-preview,
  website-concept-pictures, website-visuals.
- film-producer: production-plan.
- film-editor: rough-cut, grade-pass, sound-pass, composite-pass,
  video-deliverable.
- logo-designer: logo-brief, logo-routes, business-kit.
- quality-reviewer: disclosure-record.

## Agents left with none (reported, not removed)

- managing-director: Loses proposals and the scorecard, but is still the final
  approver (approvals.json) and signs website concepts: stays.
- gulf-reader: Made no document before this; it is a reader. Stays.

## Conversion Specialist: stays, with one job (lead, 25 December)

The conversion service goes; `cro-specialist` stays one of the 23. Job: before
the client approves, check that every page leads visitors to contact or buy,
and return faults to the web developer or the copywriter.

### The document: `cro-audit`

- It is the one that lists faults page by page, each with evidence, a fix and
  an owner. The others plan tests (experiment-plan), design a new page
  (landing-page-spec) or assess a prospect (assessment-conversion).
- It does not fit as it stands. It asks for funnel counts, cost per conversion
  and test sizing, which a site not yet live has none of. Part 2 cuts it to
  scope, verdict and findings.
- Its rules change too: needs marketing-strategy and performance-report (cut;
  need the built site), quarterly (once per build), signed by performance-lead
  (a paid ads seat; use the creative director).

### Knowledge kept (19 of 134 files in the pack)

- frameworks/calls-to-action.md
- frameworks/message-match-and-first-screen.md
- frameworks/friction-and-anxiety.md
- frameworks/trust-and-social-proof.md
- frameworks/microcopy-and-ux-writing.md
- frameworks/form-design-evidence.md
- frameworks/accessibility-for-conversion.md
- frameworks/claims-cross-check.md
- frameworks/offers-and-dark-patterns.md
- frameworks/arabic-rtl-evidence.md
- playbooks/heuristic-evaluation.md
- playbooks/forms-and-lead-flows.md
- playbooks/arabic-reader-review.md
- playbooks/cro-audit.md
- templates/cro-audit.md
- SKILL.md
- uae.md
- sources.md
- tools.md

The other 115 go: testing and statistics, analytics, user research, store and
software funnels, the scripts, the examples, the other three templates and the
library folders (f5, j8, m14, examples). SKILL.md, sources.md and tools.md are
rewritten to the one job. The kept files were picked by title and opening
lines, not read whole; part 2 reads each, and the library index files, before
anything is deleted.

### Where the check sits in the website order

Order (`tools/lib/website-state.mjs`): ... website-build, build-match,
bar-compare, approve, hosting, launch.

- Put it in the `bar-compare` step, next to the page review
  (`tools/lib/page-review.mjs`), which already runs on each new build before
  `approve`. One verdict per build, and `approve` waits for a pass.
- The page review has no contact-or-buy rule today (no such words in its
  verdict code). Coded checks that exist: a call to action that points nowhere
  (site-build/render.mjs `linkFaults`), and "no call to action" on product
  pages only (product-facts.mjs). So an ordinary page with none passes.
- Check both languages, phone and laptop, every page.
- Returns: build faults go back to the builder as page-review returns do; word
  faults need a new route to `website-copy` (the copywriter), which the page
  review does not have today.
- The page review is skipped on our own site (`ownerJudges`). Recommend this
  check runs there too: it finds faults, it does not judge taste.

## For the lead before part 2

1. Out-of-home, app-marketing, costing: go or stay.
   Conversions and attribution code is marked stays as paid ad
   measurement, not the conversion service: please confirm.
2. Booking and shop on a client website: part of "website" or not.
3. Proof sites, client SDK, CLV, mix model, bundle routes: go or stay.
4. The knowledge pool, rules registers, benchmarks, standards and exam
   rows that mention removed things are regenerated or edited in part 2;
   they were not itemised one by one here.
5. Pack text that teaches email or conversion inside kept packs (copywriter,
   graphic-designer, platform-specs: see pack-file-services.json) goes with
   the service; files listed there for email-and-messaging are the start.
6. `tools/lib/services.mjs` pins the service ids: part 2 test lives there.

## How to re-run the counts

Counts are `git ls-files` matches; each item shows the folders counted.
Not proven here: that each "goes" item can be deleted with checks green.
That is part 2. The full `npm run check` stops at its first step,
stale generated text, the same way on the untouched base.

## Deleted by the rule "one of the five services uses it" (share 3)

The lead's rulings of 25 December 2026. Paid ads means Meta, TikTok,
Snapchat, LinkedIn, X, Reddit and Google with YouTube (LEDGER 5dk), so
outdoor, radio, press, retail media, trading-desk buying, exhibition and
wayfinding work goes. UAE brand-lift budgets and the TV-screen check
moved to the ppc-specialist pack first.

- skills/uae-media-buying/ (16 files) and evals/uae-media-buying/ (6 files)
- `skills/compliance/outdoor-and-site-permits.md`
- `skills/marketing-strategist/frameworks/media-buying-brief.md`
- `skills/ppc-specialist/playbooks/marketplace-ooh-linkups.md`
- `skills/costing/library/g5/ooh-press-net-from-card.md`
- `skills/performance-lead/library/l1/programmatic.md`
- `skills/ppc-specialist/playbooks/programmatic.md`
- `skills/marketing-strategist/frameworks/offline-and-earned-media.md`
- `skills/sound-design/playbooks/broadcaster-spec-intake.md`
- `skills/graphic-designer/library/j10/wayfinding.md`
- `skills/graphic-designer/playbooks/press-and-screen-on-site.md`
- `skills/ecommerce/quick-commerce-retail-media.md`
- `skills/ecommerce/retail-media-measurement.md`
- `skills/ecommerce/amazon-ads.md`
- `skills/ecommerce/noon-ads.md`
- `skills/ecommerce/marketplace-advertising.md`
- `skills/platform-specs/ads/amazon-ads.md`
- `skills/platform-specs/ads/audio-ads.md`
- `skills/ppc-specialist/library/l2/dv360-reference.md`
- `skills/ppc-specialist/playbooks/direct-publisher-buys.md`
- `skills/sound-design/playbooks/radio-and-audio-spot.md`
- `skills/graphic-designer/library/j10/waha-clinic-wayfinding.md`
- `skills/graphic-designer/library/j10/stand-design.md`
- `skills/graphic-designer/library/j10/print-and-site-to-handoff.md`
- `skills/marketing-strategist/examples/offline-plan-daleel-home-care.md`

## Deleted by the rule "advice only is not removed" (share 3)

The owner: anything apart from the five services is removed totally, so a file
kept under a label is not removed. 136 files by folder.

- skills/account-manager: examples/field-work-and-reshoot-mina-grill.md,
  examples/regulated-launch-rawda.md, examples/roster-review-basma.md,
  frameworks/negotiation-scope.md, library/g8/chase-payment.md,
  library/g8/g8-meeting-basma-family-group.md,
  library/g8/g8-overdue-chase-rimal.md, library/g8/g8-qbr-daleel.md,
  library/g8/g8-renewal-price-rise-tharwa.md,
  library/g8/gulf-meeting-protocol.md, library/g8/negotiation-moves.md,
  library/g8/price-rise-talk.md, library/g8/qbr-template.md, library/g8/qbr.md,
  library/g8/remote-meetings.md, playbooks/integrated-campaign.md,
  playbooks/partnerships-and-sponsorship.md, playbooks/pitch-support.md,
  playbooks/present-the-plan-and-field-work.md, playbooks/roster-review.md
- skills/business-kit: library/j3/sector-events.md, library/j3/tender-pack.md
- skills/client-onboarding: library/l4/discovery-workshop.md,
  library/l4/workshop-clinic-tala.md, library/l4/workshop-method.md
- skills/community: frameworks/building-a-brand-community.md,
  frameworks/whatsapp-economics-and-policy.md,
  frameworks/whatsapp-message-count-design.md,
  library/j4/community-purpose-and-models.md, library/j4/events-and-amas.md,
  library/j4/health-metrics.md, library/j4/moderator-wellbeing.md,
  library/j4/onboarding-path.md, library/j4/platform-choice.md,
  library/j4/playbook-launch-an-owned-community.md,
  library/j4/playbook-run-a-moderator-team.md, library/j4/polls-and-prompts.md,
  library/j4/rewards-and-gamification.md, library/j4/roles-and-tiers.md,
  library/j4/shift-handover-and-training.md, library/j4/volunteer-moderators.md,
  library/j5/chatbot-handoff.md, library/j5/discord-setup-and-moderation.md,
  library/j5/forums-discourse.md, library/j5/open-a-channel.md,
  library/j5/opening-the-majlis-server.md, library/j5/slack-communities.md,
  library/j5/telegram-groups-and-bots.md, library/j5/whatsapp-business-setup.md,
  library/m11/choosing-channel-and-tool.md,
  library/m11/creators-and-ambassadors-inside.md,
  library/m11/playbook-run-a-member-content-month.md,
  playbooks/run-an-advocate-programme.md
- skills/compliance: electronic-marketing-choosing.md,
  sms-sender-ids-and-opt-out.md
- skills/costing: examples/field-work-restaurant-jewellery.md,
  frameworks/field-work-card.md, library/g5/influencer-and-creator-fees.md,
  library/g5/production-budget-structure.md,
  library/g5/talent-usage-and-buyouts.md,
  library/g5/uae-crew-and-permit-rates.md, playbooks/cost-field-work.md
- skills/ecommerce: referral-and-affiliate.md, retention.md
- skills/managing-director: examples/field-work-signoff-case.md,
  examples/msa-negotiation-case.md, examples/tender-response-bahar.md,
  frameworks/negotiation.md, frameworks/pitch-qualification.md,
  frameworks/presenting-and-pitching.md, frameworks/pricing-under-pressure.md,
  playbooks/rooms-and-representation.md, playbooks/tender-response.md
- skills/marketing-analyst: frameworks/list-health-and-deliverability.md,
  library/g7/social-influencer-lift.md
- skills/marketing-strategist: examples/creator-programme-rimal-roastery.md,
  frameworks/creator-programme.md, frameworks/events-and-sponsorship.md,
  frameworks/meeting-craft.md, library/l3/abm-najd-fleet-leasing.md,
  library/l3/abm-programme.md, library/l3/abm.md, library/l3/loyalty-design.md,
  library/l3/loyalty-reset-hayat-bakeries.md, library/l3/pr-and-comms.md,
  library/l3/pr-plan.md, library/l3/trade-marketing.md, playbooks/naming.md,
  scripts/loyalty-liability.mjs, scripts/loyalty-liability.test.mjs
- skills/operations-manager: examples/incident-wrong-post-sahaab.md,
  examples/margin-memo-ajman.md, examples/replay-dubai-clinic.md
- skills/platform-specs: ads/broadcast-cinema-and-anghami.md,
  ads/microsoft-apple-ads.md, ads/noon-talabat-careem.md,
  organic/creator-partnerships.md
- skills/ppc-specialist: library/app-ads/apple-ads.md,
  library/l2/microsoft-ads-import.md, playbooks/creator-spark-partnership-ads.md
- skills/project-manager: frameworks/person-in-the-room-routes.md,
  frameworks/run-sheet-and-venue-file.md, library/g10/event-delivery.md,
  library/g10/g10-event-rimal.md, library/g10/production-coordination.md,
  playbooks/creator-waves.md, playbooks/tender-costing.md
- skills/quality-reviewer: checklists/creator-piece.md,
  examples/wahat-cinema-review.md, playbooks/review-cinema-frames.md,
  scripts/creator-price.mjs, scripts/creator-price.test.mjs
- skills/social-media-manager: frameworks/creator-media-kit.md,
  frameworks/creator-scoring.md, library/f3/facebook-groups-and-events.md,
  library/f3/snap-lenses.md, library/f3/tiktok-shop-and-live.md,
  library/j2/ambassador-programmes.md, library/j2/creator-contracts.md,
  library/j2/creator-deal-hayat-clinic.md, library/j2/creator-roi.md,
  library/j2/partnership-ads-steps.md, library/j2/rate-cards.md,
  library/j2/run-a-creator-deal.md, library/m6/live-launch-bayt-fitness.md,
  library/m6/live-settings-and-encoders.md, library/m6/run-a-live-event.md,
  playbooks/brand-collaborations.md, playbooks/creator-collaboration.md,
  playbooks/live-and-event-coverage.md, playbooks/live-selling-show.md,
  playbooks/on-camera-direction.md, playbooks/platform-whatsapp.md,
  playbooks/production-vendors-and-budget.md, scripts/creator-roi.mjs,
  scripts/creator-roi.test.mjs

## The website build takes over (lead, 25 December)

- Nothing started `qa-report` on main either; it now starts from the build.
- `media_make`, `media_render` and the site checks at submit are on
  `website-build`, under the same limits and picture rules.
- A website build unlocks the picture plan of the piece `website` only.
- Nothing starts a `generation-plan` for a website order, on main or now.

## Manual check before launch

- A database row written before 25 Dec with a removed value is returned as
  it is and cannot be written again. Check the staging database.
