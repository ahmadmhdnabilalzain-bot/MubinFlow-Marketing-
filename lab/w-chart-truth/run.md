# Live run: chart from probes and the flowchart (4ln, 4lv, 4lx)

Run 2026-12-16, branch claude/w-chart-truth, cost 0 USD (no paid call).
Commands: `node tools/flow-map.mjs`, `node tools/flow-map-html.mjs`,
`npm run gen:check`. Pictures: `chart.png` (the flowchart), `desktop.png`,
`phone.png` (the whole page; Playwright on the file, because
`tools/capture.mjs` refuses file:// and local addresses). Fault proofs:
`faults.sh`, output `faults.txt`.

Rules applied: a requirement is built only when its probe finds the export,
a test that imports and calls it (itself or through one kit file), and code
in tools/packages/apps, other than tests, that uses it. A function that is
exported and tested but called by nothing is a gap ("unwired").
I read each proven probe against the code by hand; the known weak spots
are listed under Caveats.

## 1 sign-up (partial)

- BUILT [4lm 1] the client signs up with a mobile number
  - packages/signup/src/flow.ts:normalMobile:packages/signup/tests/mobile-gate.test.ts
- BUILT [4lm 1, 4lt] sign-up turns the choice into an order with lines and a price
  - packages/signup/src/order.ts:buildOrder:packages/signup/tests/parts.test.ts
- MISSING [4lm 1] the client picks the service
  - why: 4lm 1: the service pick is a list of one ("website") in the contract; no test proves a pick

## 2 intake (partial)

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
  - tools/lib/intake-gate.mjs:signedIntakeProblems:tools/visual-flow-intake.test.mjs
- MISSING [4lu] with no brand, no concept until a logo job is delivered and approved
  - why: 4lu: no gate holds the website job until a logo job is delivered
- BUILT [4lm] our own site skips the chat only with a recorded stand-in brief
  - tools/lib/intake-gate.mjs:intakeProblems:tools/visual-flow-intake.test.mjs

## 3 strategy-chain (proven)

- BUILT [4lc] strategy, brand and direction are signed before the concepts
  - tools/lib/step-loop.mjs:chainProblems:tools/website-flow.test.mjs

## 4 council (partial)

- BUILT [4lm 3] a council of at least three members on two vendors
  - tools/lib/order-wiring.mjs:councilProblems:tools/order-wiring.test.mjs
  - packages/contract/src/marketing-art-council-record.ts:MarketingCouncilRecord:packages/contract/tests/marketing-art-council-record.test.ts
- MISSING [4lm 3] code that runs the council: one call per member on its own model, from the chat's brief
  - why: 4lm 3: no code runs the council; the record is checked after the fact (councilProblems) but nothing makes the calls
- MISSING [4lp] every member carries the shared website pack
  - why: every member carries the shared website pack: pack skills/website-guide: not built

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

- BUILT [4lo] the build is refused until the order is paid
  - tools/lib/order-wiring.mjs:payProblems:tools/order-wiring.test.mjs
- MISSING [4lo] the order's real payment opens the build gate
  - why: 4lo: the build gate reads a paid flag that `visual-flow paid` sets by hand; no code connects a paid service order (marketingOrderPay) to it
- MISSING [4lt] payment and every cost carry an order id, so each order shows its margin
  - why: 4lt: metered calls carry a job number, not an order id, and the margin report is per piece and per client; no margin per order yet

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

- step start: signup-service
- step logo-job: intake-logo-first
- step council: council-run, council-knowledge
- step pay: pay-link, pay-order
- step hosting: hosting-ask
- step adjust: adjust-record, adjust-chat
- step live: live-record-calls, live-check
- approval ok-final: ok-final-client
- no logo to logo-job: intake-logo-first

## Caveats

- intake agents run on a runtime-configured model; the chart shows the model of the agent file.
- the 300 s council limit checks a time the caller records; no timer runs in code.
- pictures-prompts proves the picture-plan checker, not that agents produce plans.
- row probes (approvals, details) are proved by tools/flow-rows.test.mjs, which asserts each row.
- 4lp (website-guide), 4lt (order pay) and 4lu (brand source) are not on this branch yet; their requirements stay gaps until keen-hawking is merged here.
