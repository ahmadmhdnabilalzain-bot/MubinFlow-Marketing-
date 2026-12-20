# Workflow gap list

Drawn from org/workflow-gaps.json by tools/workflow-gaps.mjs; do not
edit by hand. LEDGER 4sy: no gaps means no open row.

All journeys: 36 open, 90 proven.

## Website (website): 6 open, 13 proven

- **WEB-01** sign-up: proven, unit w-order-pay
  - code: packages/signup/src/flow.ts:createFlow
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - live: docs/verification/w-z-journeys.txt
- **WEB-02** service chat: open, unit W-C6
  - code:
    packages/marketing/src/marketing/services/intake-chat.ts:marketingIntakeCh
    at
  - test:
    packages/marketing/tests/marketing/services/intake-chat-scenario.test.ts:i
    s asked less, and approves with one click
  - gap: held (4sm): the journey takes the intake agent's answers as
    recorded stand-ins; no model-backed run of the real chat is filed by this
    unit
- **WEB-03** brief: open, unit w-intake-chat
  - code:
    packages/marketing/src/marketing/services/intake-chat-apply.ts:marketingCh
    atApply
  - test:
    packages/marketing/tests/marketing/services/intake-chat-scenario.test.ts:i
    s asked less, and approves with one click
  - gap: held (4sm): the draft brief is written by the agent; not run live
    here
- **WEB-04** read-back and the client's confirm: proven, unit w-j-readback
  - code: packages/signup/src/brief-confirmed.ts:storeBriefConfirmed
  - test: packages/signup/tests/pay-first.test.ts:refuses while the brief is
    not confirmed
  - live: docs/verification/w-z-journeys.txt
- **WEB-05** payment (Stripe, verified event): proven, unit w-order-pay
  - code: packages/signup/src/callback.ts:handleCallback
  - test: packages/signup/tests/pay-first.test.ts:an event with a wrong
    signature pays nothing
  - live: docs/verification/w-z-journeys.txt
- **WEB-06** concepts at once after payment: proven, unit W-F2
  - code: packages/host-prod/src/order-machines.ts:orderStarter
  - test: tests/journeys/website-concepts.test.ts:a signed paid event puts
    the payment on the order's file
  - live: docs/verification/w-z-journeys.txt
- **WEB-07** the 5-minute pick lock: proven, unit w-order-wiring
  - code: tools/lib/pick-lock.mjs:takeLockedPick
  - test: tools/pick-lock.test.mjs:the order waits for the lock; then the
    pick joins it
  - live: docs/verification/w-z-journeys.txt
- **WEB-08** making: open, unit w-website-flow
  - code: tools/lib/website-steps.mjs:runBound
  - test: tools/website-steps.test.mjs:a filed step is not run again
  - gap: held (4sm, 4tr): judging is held, and visual making is paused by
    the pre-make gate (premake: 4tr) until the lead lifts it on the owner's
    word; the website-concepts journey shows the gate refusing the concept
    step and nothing made
- **WEB-09** senior approval: open, unit w-senior-bar
  - code: tools/lib/approval-run.mjs:approve
  - test: tools/approval-run.test.mjs:4rd: a seat sends it back with
    reasons, then approves
  - gap: held (4sm): the senior seat's judgement is a model call, stood in
    by recorded answers; the matrix and the escalation are unit-tested
- **WEB-10** previews and messages by email: proven, unit w-concept-preview
  - code: packages/worker-service/src/client-messages.ts:queueClientMessage
  - test: packages/worker-service/tests/website-order.test.ts:queues one
    message per stage change, with the date to expect
  - live: docs/verification/w-z-journeys.txt
- **WEB-11** silence never approves a website: proven, unit w-site-mubinflow
  - code: packages/worker-service/src/silence.ts:approveBySilence
  - test: packages/worker-service/tests/silence.test.ts:silence never
    approves a website delivery
  - live: docs/verification/w-z-journeys.txt
- **WEB-12** two revision rounds, fact edits free: proven, unit W-Z4
  - code:
    packages/marketing/src/marketing/services/job-adjust.ts:marketingAdjustmen
    tRefusal
  - test: tests/journeys/website-rounds.test.ts:round 1: asked, said back,
    confirmed, made, reviewed, back to the client
  - live: docs/verification/w-z-journeys.txt
- **WEB-13** delivery, the zip with guides: proven, unit w-wire-delivery
  - code:
    packages/marketing/src/marketing/services/zip-deliver.ts:marketingDeliverZ
    ip
  - test: packages/marketing/tests/marketing/zip-guide-scenario.test.ts:4rx:
    live scenario: the delivery zip of a no-host order holds the
  - live: docs/verification/w-z-journeys.txt
- **WEB-14** after-sale and support: proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **WEB-15** 7-day silence: ask the exact issue: proven, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:ISSUE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:sends once, files
    it for the senior seat, never accepts
  - live: docs/verification/w-z-journeys.txt
- **WEB-16** 24-hour reminders and the 30-day close: proven, unit
    w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:CLOSE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:files a system
    close record, no refund, one closing email
  - live: docs/verification/w-z-journeys.txt
- **WEB-17** price list set by the owner: open, unit owner (4ro)
  - code: packages/signup/src/prices.ts:loadPriceTable
  - test: packages/signup/tests/pay-first.test.ts:waits at payment with no
    price
  - gap: the price table is empty by the owner's rule (4ro): every payment
    waits at "no price" until the owner sets prices
- **WEB-18** runner wiring in the deployed host: proven, unit W-F2
  - code: packages/host-prod/src/runner-wiring.ts:wiringOf
  - test: packages/host-prod/tests/runner-mail.test.ts:names a missing
    MARKETING_ORDERS_DIR in the report
  - live: docs/verification/w-mail-run.txt
- **WEB-AR** client lines in Arabic: open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Logo, cards, signatures, stamps (logo): 2 open, 15 proven

- **LOGO-01** sign-up: proven, unit W-Z3
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: apps/web/tests/service-chats.test.ts:opens exactly the services a
    client can order at sign-up
  - live: docs/verification/w-z-journeys.txt
- **LOGO-02** service chat: proven, unit W-Z3
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:starts for the service named,
    not only the website
  - live: docs/verification/w-z-journeys.txt
- **LOGO-03** brief: proven, unit w-card-redesign
  - code:
    packages/marketing/src/marketing/services/intake-chat.ts:marketingIntakeCh
    at
  - test: tools/w-briefs.test.mjs:brief passes the owner-terms gate
  - live: docs/verification/w-briefs-logo-identity.txt
- **LOGO-04** read-back and the client's confirm: proven, unit W-Z3
  - code: packages/signup/src/brief-confirmed.ts:storeBriefConfirmed
  - test: packages/signup/tests/pay-first.test.ts:refuses while the brief is
    not confirmed
  - live: docs/verification/w-z-journeys.txt
- **LOGO-05** payment (Stripe, verified event): proven, unit W-Z3
  - code: packages/signup/src/callback.ts:handleCallback
  - test: packages/signup/tests/pay-first.test.ts:an event with a wrong
    signature pays nothing
  - live: docs/verification/w-z-journeys.txt
- **LOGO-06** concepts at once after payment: proven, unit W-LOGO-M
  - code: packages/host-prod/src/logo-wiring.ts:logoWiring
  - test: tests/journeys/order-steps.test.ts:a machine takes the paid order
    to its first 
  - live: docs/verification/w-logo-m-run.txt
- **LOGO-07** the 5-minute pick lock: proven, unit W-LOGO-M
  - code: packages/worker-service/src/logo-acts.ts:logoAct
  - test: tests/journeys/order-steps.test.ts:the client may change the pick
    for 5 minutes
  - live: docs/verification/w-logo-m-run.txt
- **LOGO-08** making: logo, cards, signatures: proven, unit w-card-redesign
  - code: packages/business-kit/src/index.ts:buildBusinessKit
  - test: packages/business-kit/tests/kit.test.ts:makes every item in both
    editions
  - live: docs/verification/w-z-journeys.txt
- **LOGO-09** senior approval: open, unit w-senior-bar
  - code: tools/lib/approval-run.mjs:approve
  - test: tools/approval-run.test.mjs:4rd: a seat sends it back with
    reasons, then approves
  - gap: held (4sm): no logo step asks the senior seat; the approval matrix
    names the seat, nothing calls it for a logo
- **LOGO-10** previews by email: proven, unit W-LOGO-M
  - code: packages/worker-service/src/logo-client.ts:logoClientSteps
  - test: tests/journeys/order-steps.test.ts:a preview is mailed at once,
    its link opens 
  - live: docs/verification/w-logo-m-run.txt
- **LOGO-11** 48 h reminder and auto-approval: proven, unit W-LOGO-M
  - code: packages/worker-service/src/logo-client.ts:watchReview
  - test: tests/journeys/order-steps.test.ts:LOGO-11: one reminder at 24 h,
    silence approves at 48 h
  - live: docs/verification/w-logo-m-run.txt
- **LOGO-12** two revision rounds: proven, unit W-LOGO-M
  - code: packages/worker-service/src/logo-acts.ts:logoAct
  - test: tests/journeys/order-steps.test.ts:LOGO-12: two rounds, counted by
    the order; a third is refused
  - live: docs/verification/w-logo-m-run.txt
- **LOGO-13** delivery and the zip with guides: proven, unit W-LOGO-M
  - code: packages/worker-service/src/logo-standin.ts:deliveryZip
  - test: packages/worker-service/tests/logo-standin.test.ts:labels every
    concept and file as a stand-in and zips the guides
  - live: docs/verification/w-logo-m-run.txt
- **LOGO-14** after-sale and support: proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **LOGO-15** 7-day silence: ask the exact issue: proven, unit W-LOGO-M
  - code: packages/host-prod/src/order-watch.ts:logoWatch
  - test: tests/journeys/order-steps.test.ts:the scheduler's order 
  - live: docs/verification/w-logo-m-run.txt
- **LOGO-16** 24-hour reminders and the 30-day close: proven, unit W-LOGO-M
  - code: packages/host-prod/src/order-watch.ts:logoWatch
  - test: tests/journeys/order-steps.test.ts:the scheduler's order 
  - live: docs/verification/w-logo-m-run.txt
- **LOGO-AR** client lines in Arabic: open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Social media content and scheduling (social-content): 6 open, 19 proven

- **SOC-01** sign-up: proven, unit W-Z3
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: apps/web/tests/service-chats.test.ts:opens exactly the services a
    client can order at sign-up
  - live: docs/verification/w-z-journeys.txt
- **SOC-02** service chat: proven, unit W-Z3
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:starts for the service named,
    not only the website
  - live: docs/verification/w-z-journeys.txt
- **SOC-03** open briefing chat (any scenario, any dialect): proven, unit
    gu-brief-chat
  - code:
    packages/marketing/src/marketing/services/intake-chat-social.ts:marketingS
    ocialCheck
  - test:
    packages/marketing/tests/marketing/services/intake-chat-social.test.ts
  - live: docs/verification/gu-brief-chat.txt
- **SOC-04** read-back and the client's confirm: proven, unit w-j-readback
  - code: packages/worker-service/src/social-order.ts:socialOrderJobs
  - test: packages/worker-service/tests/social-order.test.ts:makes nothing
    until the brief is confirmed and paid
  - live: docs/verification/w-z-journeys.txt
- **SOC-05** payment (Stripe, verified event): proven, unit w-order-pay
  - code: packages/worker-service/src/social-order.ts:socialOrderJobs
  - test: packages/worker-service/tests/social-order.test.ts:makes nothing
    until the brief is confirmed and paid
  - live: docs/verification/w-z-journeys.txt
- **SOC-06** first set made at once after payment: proven, unit w-social-beat
  - code: packages/worker-service/src/social-order.ts:makeFirstSet
  - test: packages/worker-service/tests/social-order.test.ts:
  - live: docs/verification/w-z-journeys.txt
- **SOC-07** order machine runs in production: proven, unit W-SOCPROD
  - code: packages/host-prod/src/social-ports.ts:socialBookPorts
  - test: packages/host-prod/tests/social-ports.test.ts:the clock's jobs
    table runs it: nothing is made before the payment, the first set is made
    after
  - live: docs/verification/w-socprod-run.txt
- **SOC-08** making: open, unit w-social-beat
  - code: packages/worker-service/src/social-order.ts:makeFirstSet
  - test: packages/worker-service/tests/social-order.test.ts:
  - gap: held (4sm): pictures and captions come from the model and the
    picture tool; stood in by recorded answers in the journey
- **SOC-09** senior approval: open, unit w-senior-bar
  - code: packages/worker-service/src/social-order.ts:vetted
  - test: tools/approval-run.test.mjs:4rd: a seat sends it back with
    reasons, then approves
  - gap: held (4sm): the senior seat's judgement is a model call, stood in
    by a rule in the journey
- **SOC-10** previews by email at once: proven, unit W-D2
  - code: packages/worker-service/src/social-order.ts:previewOf
  - test: tests/journeys/social-content.test.ts:every link of a preview and
    of the delivery is a route of the app
  - live: docs/verification/w-z-journeys.txt
- **SOC-11** 48 h reminder and auto-approval: proven, unit W-SOCPROD
  - code: packages/host-prod/src/social-ports.ts:socialActRecords
  - test: packages/host-prod/tests/social-ports.test.ts:silence approves at
    48 hours, not before, for a client that is not regulated
  - live: docs/verification/w-socprod-run.txt
- **SOC-12** two revision rounds: proven, unit W-SOCPROD
  - code: packages/host-prod/src/social-ports.ts:socialBookPorts
  - test: packages/host-prod/tests/social-ports.test.ts:approve and comment
    come from the app's act source; two revision rounds run on real comments,
    a third is refused
  - live: docs/verification/w-socprod-run.txt
- **SOC-13** delivery and the zip with guides: proven, unit W-SOCPROD
  - code: apps/web/src/server/data/mine-thread.ts:zipOf
  - test: apps/web/tests/social-view.test.ts:SOC-13 planted: two orders of
    one client each get their own zip, and an order with no delivery gets none
  - live: docs/verification/w-socprod-run.txt
- **SOC-14** after-sale and support: proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **SOC-15** 7-day silence: ask the exact issue: proven, unit W-Z2
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:asks once after
    the last round with no approval
  - live: docs/verification/w-z-journeys.txt
- **SOC-16** 24-hour reminders and the 30-day close: proven, unit W-Z2
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:closes the paid
    social order, once, with no refund, and tells its own machine
  - live: docs/verification/w-z-journeys.txt
- **SOC-AR** client lines in Arabic: open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group
- **SOC-17** order form: platform tick-boxes, goal preset, package: proven,
    unit gu-social-form
  - code: packages/host-prod/src/social-form.ts:writeSocialForm
  - test: apps/web/tests/social-form.test.ts
  - live: docs/verification/gu-social-form.txt
- **SOC-18** public-profile study, rotating loading screen, report: open, unit
    gu-profile-study
  - code: packages/ig-study/src/profile-report.ts:buildProfileReport
  - test: packages/ig-study/tests/profile-report.test.ts
  - live: docs/verification/gu-profile-study.txt
  - gap: report builder (buildProfileReport) and order step (studyOrder,
    host-prod/src/study-order.ts) are built and run live; host wiring and the
    loading screen follow in gu-soc-wire. ScrapeCreators waits (4uo)
- **SOC-19** one-click connection of the client's accounts after payment:
    open, unit W-J3
  - code: packages/worker-service/src/schedule-order.ts:link
  - test: packages/worker-service/tests/schedule-order.test.ts:waits for the
    client's accounts and asks once, with a link
  - gap: the link step and the connect page exist and run on the recorded
    door; a live connection waits until the builds are done (4uo: account
    set-ups wait)
- **SOC-20** scheduling and posting of approved pieces at their Gulf time:
    proven, unit w-social-beat
  - code: packages/piece-post/src/post.ts:postPiece
  - test: packages/piece-post/tests/post.test.ts:schedules at the Gulf time
    and records the log
  - live: docs/verification/w-z-journeys.txt
- **SOC-21** every piece, post or reel, is also shared as a story (4ul):
    proven, unit gu-story-reuse
  - code: packages/worker-service/src/social-order.ts:storyOf
  - test: packages/worker-service/tests/social-order-stories.test.ts
  - live: docs/verification/gu-story-reuse.txt
- **SOC-22** the content service never replies to comments or messages (4uo):
    proven, unit gu-soc-guard
  - code: packages/host-prod/src/social-form.ts:readSocialForm
  - test: packages/host-prod/tests/social-no-reply.test.ts
  - live: docs/verification/gu-soc-guard.txt
- **SOC-23** monthly fee in full in advance (4uo): proven, unit
    gu-monthly-billing
  - code: packages/signup/src/period.ts:monthPeriod
  - test: packages/signup/tests/monthly.test.ts
  - live: docs/verification/gu-monthly-billing.txt
- **SOC-24** prices shown last, after the briefing (4uk): open, unit owner (4ro)
  - code: packages/signup/src/prices.ts:loadPriceTable
  - test: none found
  - gap: 4uk names two prices but 4ro holds the price list: the table is
    empty, so the step waits at "no price"

## SEO, GEO and related services (seo-geo): 2 open, 16 proven

- **SEO-01** sign-up: proven, unit W-Z3
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: apps/web/tests/service-chats.test.ts:opens exactly the services a
    client can order at sign-up
  - live: docs/verification/w-z-journeys.txt
- **SEO-02** service chat: proven, unit W-Z3
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:starts for the service named,
    not only the website
  - live: docs/verification/w-z-journeys.txt
- **SEO-03** brief: proven, unit w-seo-beat
  - code:
    packages/marketing/src/marketing/services/intake-chat.ts:marketingIntakeCh
    at
  - test: tools/w-briefs.test.mjs:brief passes the owner-terms gate
  - live: docs/verification/w-briefs-search-optimisation.txt
- **SEO-04** read-back and the client's confirm: proven, unit w-j-readback
  - code: packages/worker-service/src/search-order.ts:clientStep
  - test: packages/worker-service/tests/search-order.test.ts:stops at the
    client's steps
  - live: docs/verification/w-z-journeys.txt
- **SEO-05** payment (Stripe, verified event): proven, unit w-order-pay
  - code: packages/worker-service/src/search-order.ts:clientStep
  - test: packages/worker-service/tests/search-order.test.ts:no audit before
    payment (pay first)
  - live: docs/verification/w-z-journeys.txt
- **SEO-06** audits start at once after payment: proven, unit w-seo-beat
  - code: packages/worker-service/src/search-order.ts:tick
  - test: packages/worker-service/tests/search-order.test.ts:runs from
    payment to the hand-over with no one else
  - live: docs/verification/w-z-journeys.txt
- **SEO-07** order machine runs in production: proven, unit W-F2
  - code: packages/worker-service/src/search-order.ts:tick
  - test: tests/journeys/seo-geo.test.ts:runs from sign-up to the hand-over
    pack
  - live: docs/verification/w-z-journeys.txt
- **SEO-08** making: audit, change set, hand-over pack: proven, unit w-seo-beat
  - code: packages/worker-service/src/search-set.ts:packFiles
  - test: packages/worker-service/tests/search-set.test.ts:
  - live: docs/verification/w-z-journeys.txt
- **SEO-09** senior approval: open, unit w-senior-bar
  - code: packages/worker-service/src/search-order.ts:tick
  - test: packages/worker-service/tests/search-order.test.ts:runs from
    payment to the hand-over with no one else
  - gap: held (4sm): the approving seat is a stand-in port in the journey;
    the seat and escalation are checked, the model call is not run
- **SEO-10** previews by email: proven, unit W-G5
  - code: packages/worker-service/src/search-client.ts:show
  - test: tests/journeys/seo-geo.test.ts:SEO-10: a preview link is mailed
  - live: docs/verification/w-g5-seo-client-steps.txt
- **SEO-11** 48 h reminder and auto-approval: proven, unit W-G5
  - code: packages/worker-service/src/search-client.ts:watchSilence
  - test: tests/journeys/seo-geo.test.ts:SEO-11: one reminder at 24 h
  - live: docs/verification/w-g5-seo-client-steps.txt
- **SEO-12** two revision rounds: proven, unit W-G5
  - code: packages/worker-service/src/search-client.ts:clientComment
  - test: tests/journeys/seo-geo.test.ts:SEO-12: two revision rounds
  - live: docs/verification/w-g5-seo-client-steps.txt
- **SEO-13** delivery and the zip with guides: proven, unit W-G5
  - code: packages/worker-service/src/search-client.ts:deliveryZip
  - test: tests/journeys/seo-geo.test.ts:SEO-13: delivery is a zip with the
    set-up guides
  - live: docs/verification/w-g5-seo-client-steps.txt
- **SEO-14** after-sale and support: proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **SEO-15** 7-day silence: ask the exact issue: proven, unit W-Z2
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:asks once after
    the last round with no approval
  - live: docs/verification/w-z-journeys.txt
- **SEO-16** 24-hour reminders and the 30-day close: proven, unit W-Z2
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:closes the paid
    social order, once, with no refund, and tells its own machine
  - live: docs/verification/w-z-journeys.txt
- **SEO-17** monthly report when sold: proven, unit w-seo-beat
  - code: packages/worker-service/src/search-order.ts:tick
  - test: packages/worker-service/tests/search-order.test.ts:runs the
    monthly report only when it was sold
  - live: docs/verification/w-z-journeys.txt
- **SEO-AR** client lines in Arabic: open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Paid ads campaign management (social-campaigns): 17 open, 11 proven

- **CAM-01** sign-up (the ads service id is paid-social): proven, unit W-Z3
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: apps/web/tests/service-chats.test.ts:opens exactly the services a
    client can order at sign-up
  - live: docs/verification/w-z-journeys.txt
- **CAM-02** service chat (ads management): proven, unit W-Z3
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:starts for the service named,
    not only the website
  - live: docs/verification/w-z-journeys.txt
- **CAM-03** ads order form: platforms, accounts, goal, budget, package:
    proven, unit gu-ads-form
  - code: packages/host-prod/src/ads-form.ts
  - test: apps/web/tests/ads-form.test.ts:writes the record and it reads
    back, with no price
  - live: docs/verification/gu-ads-form.txt
- **CAM-04** read-back of the form and plan, and the client's confirm: proven,
    unit W-Z3
  - code: packages/signup/src/brief-confirmed.ts:storeBriefConfirmed
  - test: packages/signup/tests/pay-first.test.ts:refuses while the brief is
    not confirmed
  - live: docs/verification/w-z-journeys.txt
- **CAM-05** payment (Stripe, verified event): the fee only: proven, unit W-Z3
  - code: packages/signup/src/callback.ts:handleCallback
  - test: packages/signup/tests/pay-first.test.ts:an event with a wrong
    signature pays nothing
  - live: docs/verification/w-z-journeys.txt
- **CAM-06** order machine opens at payment: first-week plan per platform:
    open, unit gu-ads-machine
  - code: packages/worker-service/src/schedule-machine.ts:openScheduling
  - test: packages/worker-service/tests/schedule-order.test.ts:asks the
    client and starts nothing without approval
  - gap: 4un: scheduling is the content service's. The only code that runs a
    campaign is the parked boost step inside the scheduling order
    (schedule-campaign.ts). No ads order machine takes a paid ads order to a
    plan, with campaigns starting paused
- **CAM-08** campaign build on Meta: campaign, ad sets, creatives, ads
    (paused): open, unit gu-ads-meta
  - code: packages/host-prod/src/ads-ports-meta.ts
  - test: packages/host-prod/tests/ads-ports-meta.test.ts:makes campaign, ad
    set, creatives and ads, all paused
  - live: docs/verification/gu-ads-meta.txt
  - gap: Built and run on the recorded Meta door (gu-ads-meta): the paid
    order builds the campaign paused, within the budget and the account limit.
    The live wire (gu-ads-wire, not merged) still has to give the host the
    Meta deps and the post id per creative. A real account waits (4uo)
- **CAM-09** senior approval of the plan and creatives: open, unit W-J2
  - code: tools/lib/approval-run.mjs:approve
  - test: tools/approval-run.test.mjs:4rd: a seat sends it back with
    reasons, then approves
  - gap: held (4sm, 4ts, 4ua): no ads step asks the senior seat; the seat is
    a recorded stand-in until the owner lifts the hold
- **CAM-10** client previews the plan, creatives and budget before launch:
    open, unit gu-ads-preview
  - code: packages/worker-service/src/ads-preview.ts
  - test: packages/worker-service/tests/ads-preview.test.ts:queues one mail
    with the link, the budget and each ad
  - live: docs/verification/gu-ads-preview.txt
  - gap: Built and run on the mail queue (gu-ads-preview): the plan, budget
    and each ad are mailed once with a preview link. The live wire
    (gu-ads-wire, not merged) still has to add the preview page and the
    signed-in door that reaches recordAdsAct
- **CAM-11** silence never approves spend; 48 h reminder for creatives only:
    open, unit gu-ads-machine
  - code: packages/worker-service/src/silence.ts:approveBySilence
  - test: packages/worker-service/tests/schedule-order.test.ts:planted:
    silence is refused as a budget approval
  - gap: the silence rule and the money refusal work on the scheduling
    order; the ads order does not use them yet
- **CAM-12** two revision rounds on ad creatives: open, unit gu-ads-preview
  - code: packages/worker-service/src/ads-preview.ts
  - test: packages/worker-service/tests/ads-preview.test.ts:grants two
    rounds and refuses the third, politely
  - live: docs/verification/gu-ads-preview.txt
  - gap: Built and run (gu-ads-preview): two rounds per creative, the third
    is refused. The live wire (gu-ads-wire, not merged) still has to reach it
    from the client's approve and change buttons
- **CAM-13** launch, only after the client approves the budget: open, unit
    gu-ads-machine
  - code: packages/worker-service/src/schedule-ports.ts:approveCampaign
  - test: packages/worker-service/tests/schedule-order.test.ts:asks the
    client and starts nothing without approval
  - gap: 4un: this row held scheduling and posting, which moved to SOC-20.
    The ads equivalent is the launch: approval of the money exists as a port,
    but no ads order takes it and starts the campaign
- **CAM-14** after-sale and support (ads): proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **CAM-15** 7-day silence: ask the exact issue: open, unit gu-ads-machine
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:asks once after
    the last round with no approval
  - gap: the rules read every watch joined through RunnerWiring.watches
    (tested); the ads service has no machine yet, so it adds its watch when
    the machine lands
- **CAM-16** 24-hour reminders; the month's close and renewal notice: open,
    unit gu-ads-machine
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:reminds a
    social and a search order, and the website's
  - gap: as CAM-15: the watch is added with the machine; the renewal notice
    follows the monthly period of CAM-23
- **CAM-AR** client lines in Arabic (ads): open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group
- **CAM-17** ad accounts connected, one button per platform, no password:
    open, unit gu-ads-accounts
  - code: packages/host-prod/src/ads-accounts.ts
  - test: packages/host-prod/tests/ads-accounts.test.ts:gives one button for
    each ticked platform
  - live: docs/verification/gu-ads-accounts.txt
  - gap: Built and run on the recorded door (gu-ads-accounts): one button
    per ticked platform, ads, comments and messages rights, no password. The
    live wire (gu-ads-wire, not merged) still has to pass it to the machine,
    set ads on the saved account in the return handler and add the consent
    wording (en, ar). Real accounts wait (4uo)
- **CAM-18** campaign writer: TikTok: proven, unit gu-ads-tiktok
  - code: packages/connect-tiktok/src/ads-write.ts
  - test: packages/connect-tiktok/tests/ads-write.test.ts
  - live: docs/verification/gu-ads-tiktok.txt
- **CAM-19** daily spend watch: warn at 80 per cent, pause at the total: open,
    unit gu-ads-run
  - code: packages/worker-service/src/ads-run.ts
  - test: packages/worker-service/tests/ads-run.test.ts:reads what each
    started campaign spent, for each Gulf day
  - live: docs/verification/gu-ads-run.txt
  - gap: Built and run on a month of recorded days (gu-ads-run): the daily
    read, the 80 per cent warning and the pause at the total. The live wire
    (gu-ads-wire, not merged) still has to add the jobs-table row that runs it
    for each ads order
- **CAM-20** tuning live campaigns: budgets, pauses, creative swaps: open,
    unit gu-ads-run
  - code: packages/worker-service/src/ads-run.ts
  - test: packages/worker-service/tests/ads-run.test.ts:calls no door but
    spend and pause, and pauses only its own
  - live: docs/verification/gu-ads-run.txt
  - gap: Only the pause is proven (gu-ads-run): it pauses a platform at its
    total and raises nothing. No step yet decides a budget change or a
    creative swap within the approved limits. The live wire (gu-ads-wire, not
    merged) adds the jobs-table row
- **CAM-21** answers to comments and messages (moved here by 4uo): open, unit
    gu-ads-replies
  - code: packages/worker-service/src/ads-replies.ts
  - test: packages/worker-service/tests/ads-replies.test.ts:thanks, in the
    person's language
  - live: docs/verification/gu-ads-replies.txt
  - gap: Built and run on recorded comments and messages (gu-ads-replies,
    rules in ads-reply-rules.ts): thanks and approved facts answered,
    sensitive ones held. The live wire (gu-ads-wire, not merged) still has to
    supply the reply doors, the facts reader and the held digest
- **CAM-22** monthly report: figures before us beside figures now: open, unit
    gu-ads-run
  - code: packages/worker-service/src/ads-report.ts
  - test: packages/worker-service/tests/ads-report.test.ts:sets the figures
    from before beside the figures of the month
  - live: docs/verification/gu-ads-run.txt
  - gap: Built and run (gu-ads-run): the month report sets the figures from
    before beside now, made once, told once in both languages. The live wire
    (gu-ads-wire, not merged) still has to add the jobs-table row that builds
    it
- **CAM-23** monthly fee in full in advance; renewal opens a new order (4uo):
    proven, unit gu-monthly-billing
  - code: packages/signup/src/period.ts:monthPeriod
  - test: packages/signup/tests/monthly.test.ts
  - live: docs/verification/gu-monthly-billing.txt
- **CAM-24** pool knowledge split: ads management apart from scheduling: open,
    unit pool-ingest (4uv)
  - code: none found
  - test: none found
  - gap: the pool has one segment, social-campaigns, "scheduling and
    campaign management"; 4un makes two services. Ads knowledge is spread over
    ppc-specialist, platform-specs and community- manager and must be tagged
    to the ads service, and scheduling knowledge to the content service,
    through ingest
- **CAM-25** packages and prices of the ads service: open, unit owner (4ro)
  - code: packages/signup/src/prices.ts:loadPriceTable
  - test: none found
  - gap: the price table is empty by the owner's rule (4ro) and the ads
    package tiers are not decided; the form and the invoice show the fee apart
    from the ad budget once they are
- **CAM-26** campaign writer: Google Ads and YouTube: proven, unit gu-ads-google
  - code: packages/connect-google/src/gads-write.ts:createAdsWriter
  - test: packages/connect-google/tests/gads-write.test.ts
  - live: docs/verification/gu-ads-google.txt
- **CAM-27** campaign writer: Snapchat and LinkedIn: proven, unit
    gu-ads-snap-linkedin
  - code: packages/connect-snapchat/src/ads-write.ts
  - test: packages/connect-snapchat/tests/ads-write.test.ts
  - live: docs/verification/gu-ads-snap-linkedin.txt
- **CAM-28** campaign writer: X and Pinterest: proven, unit gu-ads-x-pinterest
  - code: packages/connect-x/src/ads-write.ts:xAds
  - test: packages/connect-x/tests/ads-write.test.ts
  - live: docs/verification/gu-ads-x-pinterest.txt

## Support (support): 2 open, 5 proven

- **SUP-01** the support page: FAQ and form: proven, unit w-s-support
  - code: apps/web/src/app/support/page.tsx:
  - test: apps/web/tests/support-page.test.tsx:shows the FAQ and an empty
    form to a visitor
  - live: docs/verification/w-z-journeys.txt
- **SUP-02** a form entry is filed with its seat: proven, unit w-s-support
  - code: packages/marketing/src/marketing/services/support-entry.ts:
  - test: packages/marketing/tests/marketing/support-entry.test.ts:files a
    signed-in entry under the client, with its seat
  - live: docs/verification/w-z-journeys.txt
- **SUP-03** the entry is mailed to management: proven, unit w-s-support
  - code: packages/marketing/src/marketing/services/support-entry.ts:
  - test: packages/marketing/tests/marketing/support-entry.test.ts:queues a
    copy for the management address, from config only
  - live: docs/verification/w-z-journeys.txt
- **SUP-04** the seat answers; escalation up the chart: proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **SUP-05** the answer reaches the client by e-mail: proven, unit w-s-support
  - code: packages/host-prod/src/runner-mail.ts:drainOutbox
  - test: packages/host-prod/tests/runner-mail.test.ts:sends one mail for
    each id under two concurrent ticks
  - live: docs/verification/w-mail-run.txt
- **SUP-06** an answer written by the model: open, unit s-support (held 4sm)
  - code: packages/worker-service/src/support-draft.ts:
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - gap: held (4sm): the drafter is a model call; its answers are stood in
- **SUP-AR** client lines in Arabic: open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## The owner's dashboard (dashboard): 0 open, 5 proven

- **DASH-01** owner sign-in only, never shown to clients: proven, unit
    w-owner-dashboard
  - code: apps/web/src/owner/scope.ts:
  - test: apps/web/tests/owner-access.test.ts:opens for the owner's address
    only
  - live: docs/verification/w-z-journeys.txt
- **DASH-02** read-only: nothing changes an order: proven, unit
    w-owner-dashboard
  - code: apps/web/src/owner/build.ts:
  - test: apps/web/tests/owner-readonly.test.ts:4ra: the owner dashboard
    changes nothing
  - live: docs/verification/w-z-journeys.txt
- **DASH-03** every view as CSV and XLSX: proven, unit w-owner-dashboard
  - code: apps/web/src/owner/export.ts:
  - test: apps/web/tests/owner-export.test.ts:is a workbook: a summary and a
    sheet for each table
  - live: docs/verification/w-z-journeys.txt
- **DASH-04** every view as PDF, EN and AR: proven, unit W-Z3
  - code: apps/web/src/owner/pdf.ts:
  - test: apps/web/tests/owner-export.test.ts:holds Arabic text, set right
    to left
  - live: docs/verification/w-z-journeys.txt
- **DASH-05** the ledger map grades 4ra enforced: proven, unit lead
    (org/ledger-map)
  - code: org/ledger-map/4lc-4mx.json:
  - test: apps/web/tests/owner-readonly.test.ts:4ra: the owner dashboard
    changes nothing
  - live: docs/verification/w-z-journeys.txt

## mubinflow.ae (site): 1 open, 6 proven

- **SITE-01** Marketing shows as Live (4sx): proven, unit w-site-mubinflow
  - code: site-v2/src/content/products.js:PRODUCTS
  - test: site-v2/tests/site.test.mjs:4ih/4ir: the eight products, live
    flags, no HR product
  - live: docs/verification/w-z-journeys.txt
- **SITE-02** Start links to the client app, not Contact (4sx): proven, unit
    W-Z2
  - code: site-v2/src/content/products.js:hrefFor
  - test: site-v2/tests/site.test.mjs:4sx: Marketing is Live and its Start
    opens the client app
  - live: docs/verification/w-z-journeys.txt
- **SITE-03** other products offer Contact only (4sw): proven, unit
    w-site-mubinflow
  - code: site-v2/src/content/products.js:hrefFor
  - test: site-v2/tests/site.test.mjs:4is: a coming-soon card is name and
    mark only
  - live: docs/verification/w-z-journeys.txt
- **SITE-04** no price or VAT on the page (4io): proven, unit w-site-mubinflow
  - code: site-v2/src/render/family.js:
  - test: site-v2/tests/site.test.mjs:4io: no VAT line and no price on the
    page
  - live: docs/verification/w-z-journeys.txt
- **SITE-05** both languages on the home page: proven, unit w-site-mubinflow
  - code: site-v2/src/content/ar.js:
  - test: site-v2/tests/site.test.mjs:4ih/4ir: the eight products, live
    flags, no HR product
  - live: docs/verification/w-z-journeys.txt
- **SITE-07** contact, terms and privacy pages exist in both languages: open,
    unit mubinflow.ae site order (brief v7)
  - code: site-v2/src/content/en.js:
  - test: site-v2/tests/site.test.mjs:4kl: contact, terms, privacy pages
    exist in both languages
  - gap: waits for owner sign-off of brief v7: the Privacy, Terms and
    Contact pages belong to the mubinflow.ae site order and are made by that
    order, not by hand (4ky, 4lc)
- **SITE-06** the app's sign-up page reachable from the site: proven, unit W-Z3
  - code: site-v2/src/content/products.js:hrefFor
  - test: tests/journeys/site.test.ts:a visitor lands on sign-up with the
    language kept
  - live: docs/verification/w-z-journeys.txt

## Open rows by owning unit

- W-M2: 6
- gu-ads-machine: 5
- w-senior-bar: 4
- owner (4ro): 3
- gu-ads-run: 3
- gu-ads-preview: 2
- W-C6: 1
- w-intake-chat: 1
- w-website-flow: 1
- w-social-beat: 1
- gu-profile-study: 1
- W-J3: 1
- gu-ads-meta: 1
- W-J2: 1
- gu-ads-accounts: 1
- gu-ads-replies: 1
- pool-ingest (4uv): 1
- s-support (held 4sm): 1
- mubinflow.ae site order (brief v7): 1
