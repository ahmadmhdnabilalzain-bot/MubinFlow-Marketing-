# Live run: chart from probes and the flowchart (4ln, 4lv, 4lx)

Run 2026-12-16, branch claude/w-chart-truth (keen-hawking merged), cost 0
USD. Commands: node tools/flow-map.mjs, node tools/flow-map-html.mjs,
npm run gen:check. Pictures: chart.png (the flowchart), desktop.png,
phone.png (Playwright on the file; tools/capture.mjs refuses file:// and
local addresses). Faults: faults.sh, faults.txt.

A requirement is BUILT only when its probe finds the export, a test that
imports and calls it (itself or through one kit file), and non-test code
that uses it. Exported and tested but called by nothing is MISSING.
Models come from org/runtime.json. I read each BUILT probe by hand.

## 1 sign-up (partial)

- BUILT [4lm 1] the client signs up with a mobile number
  - packages/signup/src/flow.ts:normalMobile:packages/signup/tests/mobile-gate.test.ts
- BUILT [4lm 1, 4lt] sign-up turns the choice into an order with lines and a price
  - packages/signup/src/order.ts:buildOrder:packages/signup/tests/parts.test.ts
- MISSING [4lm 1] the client picks the service
  - why: 4lm 1: the service pick is a list of one ("website") in the contract; no test proves a pick

## 2 intake (proven)

- BUILT [4lm 1, 4lq] a chat that asks until the brief is enough, handed over only with the reviewer's yes
  - packages/marketing/src/marketing/services/intake-chat-fields.ts:marketingChatProblems:packages/marketing/tests/marketing/services/intake-chat.test.ts
  - packages/marketing/src/marketing/services/intake-chat-sign.ts:marketingSignIntake:packages/marketing/tests/marketing/services/intake-chat.test.ts
- BUILT [4lq] the chat agent runs with the intake tool set and the full packs
  - packages/runner/src/intake-agents.ts:runnerIntakeAgent:packages/runner/tests/intake-agents.test.ts
- BUILT [4lq] a second agent reads the draft brief cold and judges it enough or not
  - packages/runner/src/intake-agents.ts:runnerIntakeReviewer:packages/runner/tests/intake-agents.test.ts
  - tools/lib/intake-gate.mjs:signedIntakeProblems:tools/visual-flow-intake.test.mjs
- BUILT [4lm 2] an upgrade cannot be handed over without the survey of the client's site
  - packages/marketing/src/marketing/services/intake-chat-fields.ts:marketingChatProblems:packages/marketing/tests/marketing/services/intake-chat.test.ts
- BUILT [4ls] the intake records upgrade or new and the reviewer judges that scenario
  - packages/marketing/src/marketing/services/intake-chat-fields.ts:marketingChatProblems:packages/marketing/tests/marketing/services/intake-chat.test.ts
  - tools/lib/intake-gate.mjs:intakeProblems:tools/visual-flow-intake.test.mjs
- BUILT [4lu] the brand source is recorded: an existing brand confirmed by the client, or none
  - tools/lib/brand-source.mjs:sourceShapeProblems:tools/brand-source.test.mjs
  - tools/lib/brand-source.mjs:brandConditions:tools/brand-source.test.mjs
  - tools/lib/intake-gate.mjs:signedIntakeProblems:tools/visual-flow-intake.test.mjs
- BUILT [4lu] with no brand, no concept starts until a logo job is delivered and approved
  - tools/lib/brand-source.mjs:brandStartProblems:tools/brand-source.test.mjs
  - tools/lib/brand-source.mjs:nextStep:tools/brand-source.test.mjs
- BUILT [4lu] every concept and design keeps the recorded logo and colours
  - tools/lib/brand-source.mjs:conceptBrandProblems:tools/brand-source.test.mjs
  - tools/lib/brand-source.mjs:designBrandProblems:tools/brand-source.test.mjs
- BUILT [4lz] the chat settles whether the client has a website before anything else is taken
  - packages/marketing/src/marketing/services/intake-chat.ts:marketingIntakeChat:packages/marketing/tests/marketing/services/intake-chat.test.ts
- BUILT [4lx] an upgrade recorded with no brand is refused unless the survey found no logo on the site
  - packages/marketing/src/marketing/services/intake-chat.ts:marketingIntakeChat:packages/marketing/tests/marketing/services/intake-chat.test.ts
  - tools/lib/intake-gate.mjs:signedIntakeProblems:tools/visual-flow-intake.test.mjs
- BUILT [4lm] our own site skips the chat only with a recorded stand-in brief
  - tools/lib/intake-gate.mjs:intakeProblems:tools/visual-flow-intake.test.mjs

## 3 strategy-chain (proven)

- BUILT [4lc] strategy, brand and direction are signed before the concepts
  - tools/lib/step-loop.mjs:chainProblems:tools/website-flow.test.mjs

## 4 council (proven)

- BUILT [4lm 3] a council of at least three members on two vendors
  - tools/lib/order-wiring.mjs:councilProblems:tools/order-wiring.test.mjs
  - packages/contract/src/marketing-art-council-record.ts:MarketingCouncilRecord:packages/contract/tests/marketing-art-council-record.test.ts
- BUILT [4lm 3] code runs the council: one call per member on its own model, held to the time limit
  - packages/marketing/src/marketing/services/council-run.ts:marketingRunCouncil:packages/marketing/tests/marketing/council.test.ts
- BUILT [4lp] every member carries the shared website pack and the core do's and don'ts
  - pack:skills/website-guide:tools/flow-map.test.mjs
  - packages/runner/src/council-core.ts:marketingReadCouncilCore:packages/runner/tests/council-core.test.ts

## 5 concepts (proven)

- BUILT [4lm 4] five distinct concepts, each cited and reviewed
  - tools/lib/step-loop.mjs:conceptProblems:tools/website-flow.test.mjs
  - tools/lib/step-loop.mjs:conceptReviewProblems:tools/website-flow.test.mjs
- BUILT [4lm 4] a council run recorded as longer than 300 seconds is refused (the time is recorded by the caller; no timer runs in code)
  - tools/lib/order-wiring.mjs:councilProblems:tools/order-wiring.test.mjs

## 6 pictures (proven)

- BUILT [4lm 5] the picture plan the generation specialist writes is checked for prompts and sizes
  - tools/check-picture-plan.mjs:checkPlan:tools/check-picture-plan.test.mjs
- BUILT [4lm 5] paid picture calls go through the metered gateway: a job number and a step are needed
  - tools/lib/usage.mjs:gatedFetch:tools/usage.test.mjs
- BUILT [4lo] the creative director shortlists; only the shortlist reaches the client
  - tools/lib/order-wiring.mjs:shortlistOf:tools/order-wiring.test.mjs
  - tools/lib/step-loop.mjs:sendProblems:tools/visual-flow-send.test.mjs

## 7 client-pick (proven)

- BUILT [4lo] the client's pick is binding: every later design step builds it
  - tools/lib/step-loop.mjs:pickProblems:tools/website-flow.test.mjs
  - tools/lib/order-wiring.mjs:designBuildProblems:tools/order-wiring.test.mjs

## 8 motion-choice (proven)

- BUILT [4lm 6, 4lo] the client chooses static, 3D or animated after the pick
  - tools/lib/order-wiring.mjs:motionChoiceProblems:tools/order-wiring.test.mjs
  - packages/contract/src/marketing-art-website-motion-choice.ts:MarketingWebsiteMotionChoice:packages/contract/tests/marketing-art-website-motion-choice.test.ts

## 9 payment (partial)

- BUILT [4lo, 4lt] the build is refused until the job's own order is paid; another order's payment does not count
  - tools/lib/order-wiring.mjs:payProblems:tools/order-wiring.test.mjs
- MISSING [4lo] the order's real payment opens the build gate
  - why: 4lo: the build gate reads payments that `visual-flow paid` records by hand; no code connects a paid service order (marketingOrderPay) to it
- BUILT [4lt] each metered call carries its order id and the margin is shown per order
  - tools/lib/usage.mjs:writeOrderId:tools/usage-order.test.mjs
  - tools/lib/order-usage.mjs:orderUsage:tools/order-margin.test.mjs

## 10 details (proven)

- BUILT [4lm 7] the agency leads banners, buttons and details; the client is not asked
  - row website-design clientApproval:none:tools/flow-rows.test.mjs

## 11 motion (proven)

- BUILT [4lm 6] motion is built only when the client chose 3D or animated
  - tools/lib/order-wiring.mjs:onlyWhenProblems:tools/order-wiring.test.mjs

## 12 build (proven)

- BUILT [4lm 8] the build starts only after the signed steps and ends on a finished record
  - tools/lib/step-loop.mjs:doneProblems:tools/website-flow.test.mjs
  - tools/lib/step-loop.mjs:startProblems:tools/website-flow.test.mjs

## 13 hosting (partial)

- MISSING [4lo] where the site is hosted is asked and recorded on the job
  - why: where the site is hosted is asked and recorded on the job: packages/marketing/src/marketing/services/job-launch.ts marketingRecordHosting: no code of the flow calls it, only tests
- BUILT [4lo] a way to connect and host on Cloudflare, a UAE registrar, GoDaddy or other
  - packages/site-deploy/src/connect.ts:connectPath:packages/site-deploy/tests/connect.test.ts
- MISSING [4mb] the client presses one link and grants access (Domain Connect, OAuth, scoped token, invite or manual steps), with a scope and an expiry
  - why: the client presses one link and grants access (Domain Connect, OAuth, scoped token, invite or manual steps), with a scope and an expiry: packages/domain-connect/src/link.ts marketingGrantLink: no code of the flow calls it, only tests; packages/domain-connect/src/grant.ts marketingOpenGrant: no code of the flow calls it, only tests
- MISSING [4mb] the agent changes DNS and hosting only through an active grant, every change logged
  - why: the agent changes DNS and hosting only through an active grant, every change logged: packages/domain-connect/src/grant.ts marketingRecordChange: no code of the flow calls it, only tests
- MISSING [4mb] the provider is found from the domain's name servers and the route and steps are chosen for it
  - why: the provider is found from the domain's name servers and the route and steps are chosen for it: packages/domain-connect/src/discover.ts marketingDiscover: no code of the flow calls it, only tests; packages/domain-connect/src/route.ts marketingRoute: no code of the flow calls it, only tests
- MISSING [4mb] a provider with no guide gets one built from its help pages, checked and kept
  - why: 4mb: no code builds, checks or keeps a provider guide yet
- MISSING [4mb] until providers approve us, the client gets that provider's guide (English and Arabic, their exact records, a picture per step)
  - why: 4mb: no code produces or sends a provider set-up guide yet
- MISSING [4mb] the client does the steps and says when done
  - why: 4mb: no code records the client's set-up steps or their completion
- MISSING [4mb] the agent checks the DNS records and the live site and says what is wrong
  - why: the agent checks the DNS records and the live site and says what is wrong: packages/site-deploy/src/live-check.ts liveCheck: no code of the flow calls it, only tests
- MISSING [4mb] the grant is revoked or left to expire when the job is delivered
  - why: the grant is revoked or left to expire when the job is delivered: packages/domain-connect/src/grant.ts marketingRevoke: no code of the flow calls it, only tests; packages/domain-connect/src/check.ts marketingCloseGrant: no code of the flow calls it, only tests

## 14 adjustments (gap)

- MISSING [4lo] each adjustment round is asked and done on a record
  - why: each adjustment round is asked and done on a record: packages/marketing/src/marketing/services/job-launch.ts marketingAskAdjustment: no code of the flow calls it, only tests
- MISSING [4lo] the client asks in the chat and the agent fixes it
  - why: 4lo: no chat code takes a client's adjustment request and has an agent fix it; rounds are recorded by hand

## 15 live-deploy (partial)

- BUILT [4lo] the launch needs the hosting record, the final approval and a live check recorded
  - row website-launch needsRecords:final-approval:tools/flow-rows.test.mjs
- MISSING [4lo] the client's final approval and the live check are filed by code the flow calls
  - why: the client's final approval and the live check are filed by code the flow calls: packages/marketing/src/marketing/services/job-launch.ts marketingFinalApproval: no code of the flow calls it, only tests; packages/marketing/src/marketing/services/job-launch.ts marketingFileLiveCheck: no code of the flow calls it, only tests
- MISSING [4lo] the live site is checked after the deploy
  - why: the live site is checked after the deploy: packages/site-deploy/src/live-check.ts liveCheck: no code of the flow calls it, only tests
- BUILT [4lo] the site is deployed live, not only files handed over
  - packages/site-deploy/src/golive.ts:goLive:packages/site-deploy/tests/golive.test.ts

## Flowchart elements drawn red

- step start: signup-service, agents
- step pay: pay-link, agents
- step hosting: hosting-ask, agents
- decision guide-have: guide-have, agents
- step guide-build: guide-build, agents
- step host-guide: host-guide, agents
- step host-steps: host-steps, agents
- decision host-ok: host-verify
- step host-grant: host-grant, agents
- step host-set: host-set, agents
- step host-check: live-check
- step host-revoke: host-revoke, agents
- step adjust: adjust-record, adjust-chat
- step live: live-record-calls
- approval ok-grant: ok-grant-client
- approval ok-final: ok-final-client
- next hosting to guide-have: guide-have
- yes guide-have to host-guide: guide-have
- no guide-have to guide-build: guide-build
- loop host-ok to host-steps: verify-loop
- yes host-ok to host-check: host-verify

## Caveats

- the 300 s council limit checks a time the caller records; no timer runs.
- pictures-prompts proves the plan checker, not that agents write plans.
- row probes are proved by tools/flow-rows.test.mjs, which asserts each row.
- agents of client-only nodes (pay, hosting) are not read from code: red.
- 4lp and the council: built and called by the council step (visual-flow-council);
  seats come from a members module the caller passes; none is fixed in code.
- 4mb: domain-connect is built and tested, but only its own command line
  calls it; no flow code does, so it is red. Guides, client steps: no code.
