# Workflow gap list

Drawn from org/workflow-gaps.json by tools/workflow-gaps.mjs; do not
edit by hand. LEDGER 4sy: no gaps means no open row.

All journeys: 51 open, 55 proven.

## Website (website): 8 open, 11 proven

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
  - gap: held (4sm): judging is held by the owner: the journey stops at
    "ready to judge" and cannot file a live making run until the hold lifts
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
- **WEB-12** two revision rounds, fact edits free: open, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:ROUNDS_INCLUDED
  - test: tools/site-rounds.test.mjs:
  - gap: no journey step drives a revision round on a website order end to
    end; the rule is unit-tested only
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
- **WEB-18** runner wiring in the deployed host: open, unit W-F2
  - code: packages/host-prod/src/runner-wiring.ts:wiringOf
  - test: packages/host-prod/tests/runner-orders.test.ts:is put on the order
    once, however often it is told
  - gap: the paid, jobs, delivery and order-rule steps run only when
    MARKETING_ORDERS_DIR is set and the flow tools load; without it no order
    ticks and no reminder or close runs
- **WEB-AR** client lines in Arabic: open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Logo, cards, signatures, stamps (logo): 11 open, 6 proven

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
- **LOGO-03** brief: open, unit w-card-redesign
  - code:
    packages/contract/src/marketing-intake-stages.ts:MARKETING_INTAKE_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: the question set "logo-identity" exists; no filed run shows a brief
    written for it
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
- **LOGO-06** concepts at once after payment: open, unit W-N2
  - code: org/logo-package.json:steps
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: no order machine exists for the logo service: nothing takes a paid
    order to a first set of concepts org/logo-package.json lists steps (logo,
    business-cards, signature, stamp) with no code that runs them as an order
- **LOGO-07** the 5-minute pick lock: open, unit W-N2
  - code: tools/lib/pick-lock.mjs:takeLockedPick
  - test: tools/pick-lock.test.mjs:the order waits for the lock; then the
    pick joins it
  - gap: the lock is built for website concepts; no logo pick uses it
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
- **LOGO-10** previews by email: open, unit W-N2
  - code: packages/worker-service/src/client-messages.ts:queueClientMessage
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no step mails logo concepts or card drafts with a preview link
- **LOGO-11** 48 h reminder and auto-approval: open, unit W-N2
  - code: packages/worker-service/src/social-order-rules.ts:silenceApproves
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no logo piece waits for approval in any machine
- **LOGO-12** one free revision: open, unit W-N2
  - code: packages/engine/src/marketing/revisions.ts:decideRevision
  - test: packages/engine/tests/marketing/revisions.test.ts:4ry: one free
    revision per piece
  - gap: the rule exists for pieces; no logo step applies it
- **LOGO-13** delivery and the zip with guides: open, unit W-N2
  - code: packages/business-kit/src/index.ts:writeBusinessKit
  - test: packages/business-kit/tests/kit-writers.test.ts:
  - gap: the kit builder writes cards and signatures, but nothing zips them
    for the client with the guides the stamp (org/logo-package.json) has no
    builder: the business kit makes no stamp file
- **LOGO-14** after-sale and support: proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **LOGO-15** 7-day silence: ask the exact issue: open, unit W-N2
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:asks once after
    the last round with no approval
  - gap: the rules read every watch joined through RunnerWiring.watches
    (tested); this service has no machine yet, so it adds its watch when the
    machine lands
- **LOGO-16** 24-hour reminders and the 30-day close: open, unit W-N2
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:reminds a
    social and a search order, and the website's
  - gap: the rules read every watch joined through RunnerWiring.watches
    (tested); this service has no machine yet, so it adds its watch when the
    machine lands
- **LOGO-AR** client lines in Arabic: open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Social media content (social-content): 9 open, 8 proven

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
- **SOC-03** brief: open, unit w-social-beat
  - code:
    packages/contract/src/marketing-intake-stages.ts:MARKETING_INTAKE_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: the question set "organic-social" exists, but nothing runs the chat
    for it and no filed run shows a brief written for it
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
- **SOC-07** order machine runs in production: open, unit W-F2
  - code: packages/host-prod/src/service-host.ts:serviceJobs
  - test: packages/worker-service/tests/social-order.test.ts:
  - gap: serviceJobs gives the clock no socialOrders port: SocialOrderPorts
    has no production implementation, so the machine runs only in tests
    facts() (brief confirmed, paid) must read the sign-up book and the
    client-brief document; nothing does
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
- **SOC-10** previews by email at once: open, unit W-F2
  - code: packages/worker-service/src/social-order.ts:previewOf
  - test: packages/worker-service/tests/silence.test.ts:4ry: one piece: mail
    at once, reminder at 24 h, approval after 48
  - gap: BUG: the preview and delivery mails link to /client/messages and
    /client/messages?piece=..., which are no page of the app (messages has
    only a download route; the piece page is /client/piece/[id] and reads
    store posts, not the order's pieces), so a client cannot open a preview to
    approve or comment; journey SOC-10 fails on it
- **SOC-11** 48 h reminder and auto-approval: open, unit W-F2
  - code: packages/worker-service/src/social-order-rules.ts:silenceApproves
  - test: packages/worker-service/tests/silence.test.ts:4ry: one piece: mail
    at once, reminder at 24 h, approval after 48
  - gap: the machine approves by silence at 48 h (tested), but no source of
    client approve or comment acts exists in production: acts() has no
    implementation, so a client cannot approve or ask the free change; see
    SOC-07
- **SOC-12** one free revision: open, unit W-F2
  - code: packages/engine/src/marketing/revisions.ts:decideRevision
  - test: packages/engine/tests/marketing/revisions.test.ts:4ry: one free
    revision per piece
  - gap: the free change is tested on the machine; no production source of
    the client's comment reaches it; see SOC-07
- **SOC-13** delivery and the zip with guides: open, unit W-F2
  - code: apps/web/src/server/content-zip.ts:contentZip
  - test: apps/web/tests/content-zip.test.ts:
  - gap: the zip is made with its guide, but the delivery mail links to
    /client/messages, which is no page of the app, and nothing hands the kept
    zip to the client; the same link bug as SOC-10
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

## SEO, GEO and related services (seo-geo): 8 open, 10 proven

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
- **SEO-03** brief: open, unit w-seo-beat
  - code:
    packages/contract/src/marketing-intake-stages.ts:MARKETING_INTAKE_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: the question set "search-optimisation" exists; no filed run shows a
    brief written for it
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
- **SEO-07** order machine runs in production: open, unit W-F2
  - code: packages/worker-service/src/jobs-table.ts:JOBS
  - test: packages/worker-service/tests/search-order.test.ts:
  - gap: the search order machine is pure: it has no entry in the jobs table
    and no production port, so no clock takes an order forward who writes the
    audit findings (site read, AI-answer checks) for a paid order is not wired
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
- **SEO-10** previews by email: open, unit w-seo-beat
  - code: packages/worker-service/src/client-messages.ts:queueClientMessage
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no step mails the change set or the audit to the client with a
    preview link; the pack is stored at hand-over only (4ry asks for a preview
    mail of every content piece)
- **SEO-11** 48 h reminder and auto-approval: open, unit w-seo-beat
  - code: packages/worker-service/src/search-order.ts:approve
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no client approval step exists: the senior seat approves, the
    client is never asked, so no reminder or silence rule applies; confirm
    with the owner if the client should approve (4ry)
- **SEO-12** one free revision: open, unit w-seo-beat
  - code: packages/worker-service/src/search-order.ts:approve
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no client revision step exists for a change set
- **SEO-13** delivery and the zip with guides: open, unit w-seo-beat
  - code: packages/worker-service/src/search-set.ts:packFiles
  - test: packages/worker-service/tests/search-order.test.ts:runs from
    payment to the hand-over with no one else
  - gap: the pack (change set, guide, summary) is made in EN and AR but is
    stored by a port only; no step puts it in front of the client or zips it
    with the registrar and host guides (4rx)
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

## Social scheduling and campaigns (social-campaigns): 10 open, 6 proven

- **CAM-01** sign-up: proven, unit W-Z3
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: apps/web/tests/service-chats.test.ts:opens exactly the services a
    client can order at sign-up
  - live: docs/verification/w-z-journeys.txt
- **CAM-02** service chat: proven, unit W-Z3
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:starts for the service named,
    not only the website
  - live: docs/verification/w-z-journeys.txt
- **CAM-03** brief: open, unit unowned
  - code:
    packages/contract/src/marketing-intake-stages.ts:MARKETING_INTAKE_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: the question set "paid-social" exists; no filed run shows a brief
    written for it
- **CAM-04** read-back and the client's confirm: proven, unit W-Z3
  - code: packages/signup/src/brief-confirmed.ts:storeBriefConfirmed
  - test: packages/signup/tests/pay-first.test.ts:refuses while the brief is
    not confirmed
  - live: docs/verification/w-z-journeys.txt
- **CAM-05** payment (Stripe, verified event): proven, unit W-Z3
  - code: packages/signup/src/callback.ts:handleCallback
  - test: packages/signup/tests/pay-first.test.ts:an event with a wrong
    signature pays nothing
  - live: docs/verification/w-z-journeys.txt
- **CAM-06** plan and calendar at once after payment: open, unit W-J2
  - code: packages/package-plan/src/plan.ts:planPackage
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: no order machine exists for scheduling and campaign management:
    nothing takes a paid order to a calendar and previews
- **CAM-08** making: campaign build and posts: open, unit W-J2
  - code:
    packages/marketing/src/marketing/services/worker-campaign.ts:MARKETING_PLA
    TFORM_ID
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: platform campaign code exists (create, pause, budget cap) but no
    order step calls it for a client's paid order
- **CAM-09** senior approval: open, unit W-J2
  - code: tools/lib/approval-run.mjs:approve
  - test: tools/approval-run.test.mjs:4rd: a seat sends it back with
    reasons, then approves
  - gap: held (4sm): no campaign step asks the senior seat
- **CAM-10** previews by email: open, unit W-J2
  - code: packages/worker-service/src/client-messages.ts:queueClientMessage
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no step mails the calendar or a post with a preview link
- **CAM-11** 48 h reminder and auto-approval: open, unit W-J2
  - code: packages/worker-service/src/silence.ts:approveBySilence
  - test: packages/worker-service/tests/silence.test.ts:4ry: one piece: mail
    at once, reminder at 24 h, approval after 48
  - gap: the silence rule works on pieces in the store; no campaign order
    puts its pieces there
- **CAM-12** one free revision: open, unit W-J2
  - code: packages/engine/src/marketing/revisions.ts:decideRevision
  - test: packages/engine/tests/marketing/revisions.test.ts:4ry: one free
    revision per piece
  - gap: no campaign step applies the rule
- **CAM-13** scheduling and posting of approved pieces: proven, unit
    w-social-beat
  - code: packages/piece-post/src/post.ts:postPiece
  - test: packages/piece-post/tests/post.test.ts:schedules at the Gulf time
    and records the log
  - live: docs/verification/w-z-journeys.txt
- **CAM-14** after-sale and support: proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **CAM-15** 7-day silence: ask the exact issue: open, unit W-J2
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:asks once after
    the last round with no approval
  - gap: the rules read every watch joined through RunnerWiring.watches
    (tested); this service has no machine yet, so it adds its watch when the
    machine lands
- **CAM-16** 24-hour reminders and the 30-day close: open, unit W-J2
  - code: packages/site-deploy/src/scheduler-orders-multi.ts:combineWatches
  - test: packages/site-deploy/tests/order-rules-all.test.ts:reminds a
    social and a search order, and the website's
  - gap: the rules read every watch joined through RunnerWiring.watches
    (tested); this service has no machine yet, so it adds its watch when the
    machine lands
- **CAM-AR** client lines in Arabic: open, unit W-M2
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Support (support): 3 open, 4 proven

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
- **SUP-05** the answer reaches the client by e-mail: open, unit w-s-support
  - code: packages/worker-service/src/client-messages.ts:queueClientMessage
  - test: packages/worker-service/tests/support-answer.test.ts:
  - gap: the answer is queued as an outbox message; the sender that mails it
    needs the owner's e-mail account (4ry fix note); the live send is not
    filed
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

## The owner's dashboard (dashboard): 1 open, 4 proven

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
- **DASH-05** the ledger map shows 4ra as missing: open, unit lead
    (org/ledger-map)
  - code: org/ledger-map/4lc-4mx.json:
  - test: tools/ledger-map.test.mjs:
  - gap: org/ledger-map/4lc-4mx.json grades 4ra "missing" although the
    dashboard and its tests exist; out of scope here: the lead owns
    org/ledger-*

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

- W-N2: 8
- W-J2: 8
- W-F2: 7
- W-M2: 6
- w-seo-beat: 5
- w-senior-bar: 4
- w-social-beat: 2
- W-C6: 1
- w-intake-chat: 1
- w-website-flow: 1
- w-site-mubinflow: 1
- owner (4ro): 1
- w-card-redesign: 1
- unowned: 1
- w-s-support: 1
- s-support (held 4sm): 1
- lead (org/ledger-map): 1
- mubinflow.ae site order (brief v7): 1
