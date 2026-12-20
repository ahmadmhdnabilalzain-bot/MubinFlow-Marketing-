# Workflow gap list

Drawn from org/workflow-gaps.json by tools/workflow-gaps.mjs; do not
edit by hand. LEDGER 4sy: no gaps means no open row.

All journeys: 67 open, 39 proven.

## Website (website): 9 open, 10 proven

- **WEB-01** sign-up: proven, unit w-order-pay
  - code: packages/signup/src/flow.ts:createFlow
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - live: docs/verification/w-z-journeys.txt
- **WEB-02** service chat: open, unit w-intake-chat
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
- **WEB-06** concepts at once after payment: open, unit w-order-wiring
  - code: packages/host-prod/src/signup.ts:signupOf
  - test: packages/host-prod/tests/order-start.test.ts:queues a start unit
    for a paid service order
  - gap: the verified event enqueues website-order-start, but the production
    host registers no order runner: useStartOrder has no caller outside tests,
    so the unit ends notConnected recordVerifiedPayment, which writes the
    payment on order.json, has no caller outside a script, so the order file
    never shows paid and the concept steps wait (journey: first missing step,
    EN and AR)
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
- **WEB-18** runner wiring in the deployed host: open, unit w-host-deploy
  - code: packages/host-prod/src/runner-wiring.ts:wiringOf
  - test: packages/host-prod/tests/runner-orders.test.ts:is put on the order
    once, however often it is told
  - gap: the paid, jobs, delivery and order-rule steps run only when
    MARKETING_ORDERS_DIR is set and the flow tools load; without it no order
    ticks and no reminder or close runs
- **WEB-AR** client lines in Arabic: open, unit w-arabic
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Logo, cards, signatures, stamps (logo): 15 open, 2 proven

- **LOGO-01** sign-up: open, unit w-order-pay
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: sign-up lists only "website"; "logo" is refused as bad-service (its
    intake id is "logo-identity") (journey: first missing step)
- **LOGO-02** service chat: open, unit w-intake-chat
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:lists the five that launch
    together, then those that come later
  - gap: org/service-chats.json has open:false for this service the chat
    page filters orders to "website" and posts service "website"
- **LOGO-03** brief: open, unit w-card-redesign
  - code:
    packages/contract/src/marketing-intake-stages.ts:MARKETING_INTAKE_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: the question set "logo-identity" exists; no filed run shows a brief
    written for it
- **LOGO-04** read-back and the client's confirm: open, unit w-j-readback
  - code: packages/signup/src/brief-confirmed.ts:storeBriefConfirmed
  - test: packages/signup/tests/pay-first.test.ts:refuses while the brief is
    not confirmed
  - gap: the read-back gate is the website job's; the logo job has no order
    that reaches it
- **LOGO-05** payment (Stripe, verified event): open, unit w-order-pay
  - code: packages/signup/src/callback.ts:handleCallback
  - test: packages/signup/tests/pay-first.test.ts:an event with a wrong
    signature pays nothing
  - gap: payment works for a signed-up order; a logo order cannot be signed
    up, and no price exists for "logo" in the price table
- **LOGO-06** concepts at once after payment: open, unit unowned
  - code: org/logo-package.json:steps
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: no order machine exists for the logo service: nothing takes a paid
    order to a first set of concepts org/logo-package.json lists steps (logo,
    business-cards, signature, stamp) with no code that runs them as an order
- **LOGO-07** the 5-minute pick lock: open, unit unowned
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
- **LOGO-10** previews by email: open, unit unowned
  - code: packages/worker-service/src/client-messages.ts:queueClientMessage
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no step mails logo concepts or card drafts with a preview link
- **LOGO-11** 48 h reminder and auto-approval: open, unit unowned
  - code: packages/worker-service/src/social-order-rules.ts:silenceApproves
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no logo piece waits for approval in any machine
- **LOGO-12** one free revision: open, unit unowned
  - code: packages/engine/src/marketing/revisions.ts:decideRevision
  - test: packages/engine/tests/marketing/revisions.test.ts:4ry: one free
    revision per piece
  - gap: the rule exists for pieces; no logo step applies it
- **LOGO-13** delivery and the zip with guides: open, unit unowned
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
- **LOGO-15** 7-day silence: ask the exact issue: open, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:ISSUE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:sends once, files
    it for the senior seat, never accepts
  - gap: the scheduler reads website order files only
- **LOGO-16** 24-hour reminders and the 30-day close: open, unit
    w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:CLOSE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:files a system
    close record, no refund, one closing email
  - gap: the scheduler reads website order files only
- **LOGO-AR** client lines in Arabic: open, unit w-arabic
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Social media content (social-content): 9 open, 8 proven

- **SOC-01** sign-up: open, unit w-order-pay
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: sign-up lists only "website"; "social-content" is refused as
    bad-service, so a client cannot start this order (journey: first missing
    step)
- **SOC-02** service chat: open, unit w-intake-chat
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:lists the five that launch
    together, then those that come later
  - gap: org/service-chats.json has open:false for this service, so its chat
    route shows the coming-soon page the chat page filters orders to "website"
    and posts service "website"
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
- **SOC-07** order machine runs in production: open, unit w-order-wiring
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
- **SOC-10** previews by email at once: proven, unit w-social-beat
  - code: packages/worker-service/src/piece-mail.ts:mailPiece
  - test: packages/worker-service/tests/silence.test.ts:4ry: one piece: mail
    at once, reminder at 24 h, approval after 48
  - live: docs/verification/w-z-journeys.txt
- **SOC-11** 48 h reminder and auto-approval: proven, unit w-social-beat
  - code: packages/worker-service/src/social-order-rules.ts:silenceApproves
  - test: packages/worker-service/tests/silence.test.ts:4ry: one piece: mail
    at once, reminder at 24 h, approval after 48
  - live: docs/verification/w-z-journeys.txt
- **SOC-12** one free revision: proven, unit w-social-beat
  - code: packages/engine/src/marketing/revisions.ts:decideRevision
  - test: packages/engine/tests/marketing/revisions.test.ts:4ry: one free
    revision per piece
  - live: docs/verification/w-z-journeys.txt
- **SOC-13** delivery and the zip with guides: proven, unit w-social-beat
  - code: apps/web/src/server/content-zip.ts:contentZip
  - test: apps/web/tests/content-zip.test.ts:
  - live: docs/verification/w-z-journeys.txt
- **SOC-14** after-sale and support: proven, unit w-s-support
  - code:
    packages/marketing/src/marketing/services/support-answer.ts:marketingAnswe
    rSupport
  - test: packages/marketing/tests/marketing/support-answer.test.ts:gives
    the entry to its seat and queues the reply to the sender
  - live: docs/verification/w-z-journeys.txt
- **SOC-15** 7-day silence: ask the exact issue: open, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:ISSUE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:sends once, files
    it for the senior seat, never accepts
  - gap: the scheduler's order rules read website order files only
    (tools/lib/scheduler-wiring.mjs flowWatch); a social order is never seen
    by them
- **SOC-16** 24-hour reminders and the 30-day close: open, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:CLOSE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:files a system
    close record, no refund, one closing email
  - gap: social-order waits on the client with one message; the daily
    reminder and the 30-day close are the scheduler's, which does not read
    social orders, so a silent client is never closed
- **SOC-AR** client lines in Arabic: open, unit w-arabic
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## SEO, GEO and related services (seo-geo): 12 open, 6 proven

- **SEO-01** sign-up: open, unit w-order-pay
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: sign-up lists only "website"; "seo-geo" is refused as bad-service
    (its intake id is "search-optimisation") (journey: first missing step)
- **SEO-02** service chat: open, unit w-intake-chat
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:lists the five that launch
    together, then those that come later
  - gap: org/service-chats.json has open:false for this service the chat
    page filters orders to "website" and posts service "website"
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
- **SEO-07** order machine runs in production: open, unit w-order-wiring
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
- **SEO-15** 7-day silence: ask the exact issue: open, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:ISSUE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:sends once, files
    it for the senior seat, never accepts
  - gap: the scheduler reads website order files only; a search order is
    never seen by it
- **SEO-16** 24-hour reminders and the 30-day close: open, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:CLOSE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:files a system
    close record, no refund, one closing email
  - gap: the scheduler reads website order files only; a silent search
    client is never reminded or closed
- **SEO-17** monthly report when sold: proven, unit w-seo-beat
  - code: packages/worker-service/src/search-order.ts:tick
  - test: packages/worker-service/tests/search-order.test.ts:runs the
    monthly report only when it was sold
  - live: docs/verification/w-z-journeys.txt
- **SEO-AR** client lines in Arabic: open, unit w-arabic
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## Social scheduling and campaigns (social-campaigns): 14 open, 2 proven

- **CAM-01** sign-up: open, unit w-order-pay
  - code:
    packages/contract/src/marketing-intake-chat.ts:MARKETING_SIGNUP_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: sign-up lists only "website"; "social-campaigns" is refused as
    bad-service (its intake id is "paid-social") (journey: first missing step)
- **CAM-02** service chat: open, unit w-intake-chat
  - code: apps/web/src/app/client/chat/page.tsx:Messages
  - test: apps/web/tests/service-chats.test.ts:lists the five that launch
    together, then those that come later
  - gap: org/service-chats.json has open:false for this service the chat
    page filters orders to "website" and posts service "website"
- **CAM-03** brief: open, unit unowned
  - code:
    packages/contract/src/marketing-intake-stages.ts:MARKETING_INTAKE_SERVICES
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: the question set "paid-social" exists; no filed run shows a brief
    written for it
- **CAM-04** read-back and the client's confirm: open, unit unowned
  - code: packages/signup/src/brief-confirmed.ts:storeBriefConfirmed
  - test: packages/signup/tests/pay-first.test.ts:refuses while the brief is
    not confirmed
  - gap: no campaign order reaches the read-back gate
- **CAM-05** payment (Stripe, verified event): open, unit w-order-pay
  - code: packages/signup/src/callback.ts:handleCallback
  - test: packages/signup/tests/pay-first.test.ts:an event with a wrong
    signature pays nothing
  - gap: no price exists for the service and it cannot be signed up
- **CAM-06** plan and calendar at once after payment: open, unit unowned
  - code: packages/package-plan/src/plan.ts:planPackage
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: no order machine exists for scheduling and campaign management:
    nothing takes a paid order to a calendar and previews
- **CAM-08** making: campaign build and posts: open, unit unowned
  - code:
    packages/marketing/src/marketing/services/worker-campaign.ts:MARKETING_PLA
    TFORM_ID
  - test: packages/signup/tests/parts.test.ts:refuses a service the agency
    does not offer
  - gap: platform campaign code exists (create, pause, budget cap) but no
    order step calls it for a client's paid order
- **CAM-09** senior approval: open, unit w-senior-bar
  - code: tools/lib/approval-run.mjs:approve
  - test: tools/approval-run.test.mjs:4rd: a seat sends it back with
    reasons, then approves
  - gap: held (4sm): no campaign step asks the senior seat
- **CAM-10** previews by email: open, unit unowned
  - code: packages/worker-service/src/client-messages.ts:queueClientMessage
  - test: packages/signup/tests/parts.test.ts:finishes only with the proof
    that proved the address
  - gap: no step mails the calendar or a post with a preview link
- **CAM-11** 48 h reminder and auto-approval: open, unit unowned
  - code: packages/worker-service/src/silence.ts:approveBySilence
  - test: packages/worker-service/tests/silence.test.ts:4ry: one piece: mail
    at once, reminder at 24 h, approval after 48
  - gap: the silence rule works on pieces in the store; no campaign order
    puts its pieces there
- **CAM-12** one free revision: open, unit unowned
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
- **CAM-15** 7-day silence: ask the exact issue: open, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:ISSUE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:sends once, files
    it for the senior seat, never accepts
  - gap: the scheduler reads website order files only
- **CAM-16** 24-hour reminders and the 30-day close: open, unit w-site-mubinflow
  - code: packages/site-deploy/src/scheduler-orders.ts:CLOSE_AFTER_MS
  - test: packages/site-deploy/tests/order-rules.test.ts:files a system
    close record, no refund, one closing email
  - gap: the scheduler reads website order files only
- **CAM-AR** client lines in Arabic: open, unit w-arabic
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
- **SUP-AR** client lines in Arabic: open, unit w-arabic
  - code:
    packages/contract/src/marketing-client-arabic.ts:marketingClientLine
  - test: tools/arabic-gate.test.mjs:the strings of a messages key
  - gap: held (4me): org/client-arabic/gated.json lists no group, so every
    client line is served in English to an Arabic reader; the journey AR run
    names each line it met. Needs the Arabic gate run (live model) for each
    group

## The owner's dashboard (dashboard): 2 open, 3 proven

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
- **DASH-04** every view as PDF, EN and AR: open, unit w-owner-dashboard
  - code: apps/web/src/owner/pdf.ts:
  - test: apps/web/tests/owner-export.test.ts:holds Arabic and keeps a
    formula from running
  - gap: the test covers CSV Arabic; a PDF with shaped Arabic is not proven
    by a filed run in this unit
- **DASH-05** the ledger map shows 4ra as missing: open, unit lead
    (org/ledger-map)
  - code: org/ledger-map/4lc-4mx.json:
  - test: tools/ledger-map.test.mjs:
  - gap: org/ledger-map/4lc-4mx.json grades 4ra "missing" although the
    dashboard and its tests exist; out of scope here: the lead owns
    org/ledger-*

## mubinflow.ae (site): 3 open, 4 proven

- **SITE-01** Marketing shows as Live (4sx): proven, unit w-site-mubinflow
  - code: site-v2/src/content/products.js:PRODUCTS
  - test: site-v2/tests/site.test.mjs:4ih/4ir: the eight products, live
    flags, no HR product
  - live: docs/verification/w-z-journeys.txt
- **SITE-02** Start links to the client app, not Contact (4sx): open, unit
    w-site-mubinflow
  - code: site-v2/src/content/products.js:hrefFor
  - test: site-v2/tests/site.test.mjs:4il/4is: Marketing leads to its home,
    others to contact
  - gap: hrefFor sends Marketing to "/marketing/", a placeholder, not to the
    app's sign-in and start no check fails when the target is anything but the
    app (4sx)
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
    unit w-site-mubinflow
  - code: site-v2/src/content/en.js:
  - test: site-v2/tests/site.test.mjs:4kl: contact, terms, privacy pages
    exist in both languages
  - gap: the test is marked TODO (LEDGER 4ky) and fails: /en/contact/ is not
    built here; the pages are to come through the site job every other product
    sends its visitor to Contact (4sw), so the demo-booking page must exist
    before launch
- **SITE-06** the app's sign-up page reachable from the site: open, unit
    w-site-mubinflow
  - code: apps/web/src/app/sign-up/page.tsx:
  - test: apps/web/tests/start.test.ts:
  - gap: no journey test follows the site's Start link to the app's sign-up;
    the link target is the 4sx gap above

## Open rows by owning unit

- unowned: 13
- w-site-mubinflow: 12
- w-intake-chat: 6
- w-arabic: 6
- w-order-pay: 6
- w-senior-bar: 5
- w-seo-beat: 5
- w-order-wiring: 3
- w-social-beat: 2
- w-website-flow: 1
- owner (4ro): 1
- w-host-deploy: 1
- w-card-redesign: 1
- w-j-readback: 1
- w-s-support: 1
- s-support (held 4sm): 1
- w-owner-dashboard: 1
- lead (org/ledger-map): 1
