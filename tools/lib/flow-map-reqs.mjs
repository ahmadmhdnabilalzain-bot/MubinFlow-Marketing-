// What 4lm, 4lo, 4lp, 4lq, 4ls, 4lt and 4lu ask of each step, and the
// code that does it (LEDGER 4ln). A requirement with no probe is a
// gap and carries the wording of the ledger line. A probe names a
// file and an exported name (or a lifecycle row key) and the test
// file that proves it; tools/flow-map.mjs checks each one exists.
const MK = 'packages/marketing/src/marketing/services/';
const MT = 'packages/marketing/tests/marketing/';
const OW = 'tools/lib/order-wiring.mjs';
const DC = 'packages/domain-connect/';
const OWT = 'tools/order-wiring.test.mjs';
const PF = 'tools/lib/pay-first.mjs';
const PFT = 'tools/pay-first.test.mjs';
const LOOP = 'tools/lib/step-loop.mjs';
const BR = 'tools/lib/brand-source.mjs';
const BRT = 'tools/brand-source.test.mjs';
const WFT = 'tools/website-flow.test.mjs';
const CHAT = `${MT}services/intake-chat.test.ts`;
const PG = 'tools/lib/preview-prompt.mjs';
const PT = 'tools/concept-preview.test.mjs';
const fn = (file, name, test) => ({ file, fn: name, test });

export const REQS = {
  'sign-up': [
    { id: 'signup-mobile', ledger: '4lm 1', text: 'the client signs ' +
      'up with a mobile number', probes: [fn('packages/signup/src/' +
      'flow.ts', 'normalMobile', 'packages/signup/tests/' +
      'mobile-gate.test.ts')] },
    { id: 'signup-order', ledger: '4lm 1, 4lt', text: 'sign-up turns ' +
      'the choice into an order with lines and a price',
    probes: [fn('packages/signup/src/order.ts', 'buildOrder',
      'packages/signup/tests/parts.test.ts')] },
    { id: 'signup-service', ledger: '4lm 1', text: 'the client picks the ' +
      'service and the pick opens the website job, once a month; a ' +
      'service shown as coming is not orderable', probes: [{ ...fn(
      'packages/signup/src/flow.ts', 'createFlow',
      'packages/signup/tests/parts.test.ts'),
    says: 'the pick opens the website job' }] },
  ],
  intake: [
    { id: 'intake-chat', ledger: '4lm 1, 4lq', text: 'a chat that ' +
      'asks until the brief is enough, handed over only with the ' +
      'reviewer\'s yes', probes: [fn(`${MK}intake-chat-fields.ts`,
      'marketingChatProblems', CHAT), fn(`${MK}intake-chat-sign.ts`,
      'marketingSignIntake', CHAT)] },
    { id: 'intake-agent', ledger: '4lq', text: 'the chat agent runs ' +
      'with the intake tool set and the full packs', probes: [
      fn('packages/runner/src/intake-agents.ts', 'runnerIntakeAgent',
        'packages/runner/tests/intake-agents.test.ts')] },
    { id: 'intake-reviewer', ledger: '4lq', text: 'a second agent ' +
      'reads the draft brief cold and judges it enough or not',
    probes: [fn('packages/runner/src/intake-agents.ts',
      'runnerIntakeReviewer',
      'packages/runner/tests/intake-agents.test.ts'),
    fn('tools/lib/intake-gate.mjs', 'signedIntakeProblems',
      'tools/visual-flow-intake.test.mjs')] },
    { id: 'intake-site', ledger: '4lm 2', text: 'an upgrade cannot ' +
      'be handed over without the survey of the client\'s site',
    probes: [fn(`${MK}intake-chat-fields.ts`, 'marketingChatProblems',
      CHAT)] },
    { id: 'intake-scenario', ledger: '4ls', text: 'the intake records ' +
      'upgrade or new and the reviewer judges that scenario',
    probes: [fn(`${MK}intake-chat-fields.ts`, 'marketingChatProblems',
      CHAT), fn('tools/lib/intake-gate.mjs', 'intakeProblems',
      'tools/visual-flow-intake.test.mjs')] },
    { id: 'intake-brand', ledger: '4lu', text: 'the brand source is ' +
      'recorded: an existing brand confirmed by the client, or none',
    probes: [fn(BR, 'sourceShapeProblems', BRT), fn(BR,
      'brandConditions', BRT), fn('tools/lib/intake-gate.mjs',
      'signedIntakeProblems', 'tools/visual-flow-intake.test.mjs')] },
    { id: 'intake-logo-first', ledger: '4lu', text: 'with no brand, ' +
      'no concept starts until a logo job is delivered and approved',
    probes: [fn(BR, 'brandStartProblems', BRT), fn(BR, 'nextStep',
      BRT)] },
    { id: 'intake-brand-kept', ledger: '4lu', text: 'every concept and ' +
      'design keeps the recorded logo and colours', probes: [fn(BR,
      'conceptBrandProblems', BRT), fn(BR, 'designBrandProblems',
      BRT)] },
    { id: 'intake-site-first', ledger: '4lz', text: 'the chat settles ' +
      'whether the client has a website before anything else is taken',
    probes: [{ ...fn(`${MK}intake-chat.ts`, 'marketingIntakeChat', CHAT),
      says: 'ask first whether the client has a' }] },
    { id: 'intake-upgrade-brand', ledger: '4lx', text: 'an upgrade ' +
      'recorded with no brand is refused unless the survey found no ' +
      'logo on the site', probes: [{ ...fn(`${MK}intake-chat.ts`,
      'marketingIntakeChat', CHAT), says: 'a client with a site has a logo' },
    { ...fn('tools/lib/intake-gate.mjs', 'signedIntakeProblems',
      'tools/visual-flow-intake.test.mjs'),
    says: 'an upgrade has a logo on its site' }] },
    { id: 'intake-own-site', ledger: '4lm', text: 'our own site skips ' +
      'the chat only with a recorded stand-in brief', probes: [
      fn('tools/lib/intake-gate.mjs', 'intakeProblems',
        'tools/visual-flow-intake.test.mjs')] },
  ],
  'strategy-chain': [
    { id: 'chain-signed', ledger: '4lc', text: 'strategy, brand and ' +
      'direction are signed before the concepts', probes: [
      fn(LOOP, 'chainProblems', WFT)] },
  ],
  council: [
    { id: 'council-mix', ledger: '4lm 3', text: 'a council of at ' +
      'least three members on two models', probes: [
      fn(OW, 'councilProblems', OWT), fn('packages/contract/src/' +
      'marketing-art-council-record.ts', 'MarketingCouncilRecord',
      'packages/contract/tests/marketing-art-council-record.test.ts')] },
    { id: 'council-run', ledger: '4lm 3', text: 'code runs the council: ' +
      'one call per member on its own model, held to the time limit',
    probes: [fn(`${MK}council-run.ts`, 'marketingRunCouncil',
      `${MT}council.test.ts`)] },
    { id: 'council-slots', ledger: '4ly', text: 'each of the five draft ' +
      'slots is given its own statement, so the drafts differ by ' +
      'design', probes: [fn(`${MK}council-assign.ts`, 'assignStatements',
      `${MT}council.test.ts`)] },
    { id: 'council-seats', ledger: '4ly, 4na', text: 'the seats are an Opus ' +
      'creative director and two Sonnet agents, all Claude, none cheap',
    probes: [fn('packages/runner/src/council-members.ts',
      'marketingCouncilMembers',
      'packages/runner/tests/council-members.test.ts')] },
    { id: 'distinct-judge', ledger: '4ly', text: 'a judge among the ' +
      'seats names any two of the five that are the same design, and ' +
      'the council goes back to drafting', probes: [{ ...fn(
      `${MK}council-distinct.ts`, 'readPairs', `${MT}council.test.ts`),
    says: 'the judge of distinctness' }] },
    { id: 'council-knowledge', ledger: '4lp', text: 'every member ' +
      'carries the shared website pack and the core do\'s and don\'ts',
    probes: [{ pack: 'website-guide', test: 'tools/flow-map.test.mjs' },
      fn('packages/runner/src/council-core.ts', 'marketingReadCouncilCore',
        'packages/runner/tests/council-core.test.ts')] },
  ],
  concepts: [
    { id: 'concepts-five', ledger: '4lm 4', text: 'five distinct ' +
      'concepts, each cited and reviewed', probes: [
      fn(LOOP, 'conceptProblems', WFT),
      fn(LOOP, 'conceptReviewProblems', WFT)] },
    { id: 'concepts-time', ledger: '4lm 4', text: 'a council run recorded ' +
      'as longer than 300 seconds is refused (the time is recorded by ' +
      'the caller; no timer runs in code)', probes: [
      fn(OW, 'councilProblems', OWT)] },
  ],
  previews: [
    { id: 'previews-gates', ledger: '4qf, 4qg', text: 'an image prompt ' +
      'with an Arabic letter, the word "AI", a missing palette hex, a ' +
      'broken signed fact or too many characters is refused before any ' +
      'image call', probes: [fn(PG, 'promptFaults', PT)] },
    { id: 'previews-floor', ledger: '4qf, 4qh, 4nt', text: 'each image ' +
      'is judged by the floor gate against the reference list and its ' +
      'concept; a fail goes back once, a second holds that concept only',
    probes: [fn('tools/lib/preview-run.mjs', 'previewOne', PT)] },
    { id: 'previews-signoff', ledger: '4qe, 4qp', text: 'no creative ' +
      'director sign-off without a standing preview, and one that passed',
    probes: [fn('tools/lib/preview-flow.mjs', 'signoffPreviewProblems',
      PT)] },
  ],
  pictures: [
    { id: 'pictures-prompts', ledger: '4lm 5', text: 'the picture ' +
      'plan the generation specialist writes is checked for prompts ' +
      'and sizes', probes: [fn('tools/check-picture-plan.mjs',
      'checkPlan', 'tools/check-picture-plan.test.mjs')] },
    { id: 'pictures-make', ledger: '4lm 5', text: 'paid picture calls ' +
      'go through the metered gateway: a job number and a step are ' +
      'needed', probes: [fn('tools/lib/usage.mjs', 'gatedFetch',
      'tools/usage.test.mjs')] },
    { id: 'pictures-director', ledger: '4lo', text: 'the creative ' +
      'director shortlists; only the shortlist reaches the client',
    probes: [fn(OW, 'shortlistOf', OWT),
      fn(LOOP, 'sendProblems', 'tools/visual-flow-send.test.mjs')] },
  ],
  'client-pick': [
    { id: 'pick-binding', ledger: '4lo', text: 'the client\'s pick ' +
      'is binding: every later design step builds it', probes: [
      fn(LOOP, 'pickProblems', WFT),
      fn(OW, 'designBuildProblems', OWT)] },
  ],
  'motion-choice': [
    { id: 'motion-choice', ledger: '4lm 6, 4lo, 5bb', text: 'the client ' +
      'picks live 3D, film or made 3D after the pick', probes: [
      fn(OW, 'motionChoiceProblems', OWT), fn('packages/contract/src/' +
      'marketing-art-website-motion-choice.ts',
      'MarketingWebsiteMotionChoice', 'packages/contract/tests/' +
      'marketing-art-website-motion-choice.test.ts')] },
  ],
  payment: [
    { id: 'pay-first', ledger: '4re, 4qs', text: 'no concept work ' +
      'starts on an unpaid order: every concept entry point refuses it ' +
      'with unpaid-order, and the full amount is asked, no deposit',
    probes: [fn(PF, 'payHolds', PFT), fn(PF, 'paymentOwed', PFT)] },
    { id: 'pay-ask', ledger: '4re, 4qq, 4qx', text: 'payment is asked ' +
      'only after the intake is complete and the brief confirmed; with ' +
      'payments off or no price the order waits at payment; only the ' +
      'signed Stripe event pays', probes: [fn(PF, 'askProblems', PFT), {
      ...fn('packages/signup/src/pay-ask.ts', 'marketingPayAsk',
        'packages/signup/tests/pay-first.test.ts'),
      says: 'refuses while the brief is not confirmed' }] },
    { id: 'pay-gate', ledger: '4lo, 4lt', text: 'the build is ' +
      'refused until the job\'s own order is paid; another order\'s ' +
      'payment does not count', probes: [fn(OW, 'payProblems', OWT)] },
    { id: 'pay-invoice', ledger: '4mf', text: 'the checkout asks for an ' +
      'invoice in the seller\'s name (no tax line) and the paid order ' +
      'keeps the invoice id and link', probes: [{ ...fn(
      'packages/pay-stripe/src/index.ts', 'sessionForm',
      'packages/pay-stripe/tests/checkout-form.test.ts'),
    says: 'asks Stripe for an invoice naming the seller' }, { ...fn(
      'packages/signup/src/callback.ts', 'handleCallback',
      'packages/signup/tests/proof.test.ts'),
    says: 'providerInvoice' }] },
    { id: 'pay-link', ledger: '4lo, 4lt', text: 'the build gate reads ' +
      'the payment of the job\'s own order from the sign-up book; ' +
      'another order\'s payment does not release it', probes: [{
      ...fn(`${MK}job-delivery.ts`, 'marketingMayBuild',
        `${MT}job-delivery.test.ts`),
      says: 'is not released by another order' }, fn(
      `${MK}job-delivery.ts`, 'marketingOrderFacts',
      `${MT}job-delivery.test.ts`)] },
    { id: 'pay-order', ledger: '4lt', text: 'each metered call carries ' +
      'its order id and the margin is shown per order', probes: [fn(
      'tools/lib/usage.mjs', 'writeOrderId', 'tools/usage-order.test.mjs'),
      fn('tools/lib/order-usage.mjs', 'orderUsage',
        'tools/order-margin.test.mjs')] },
  ],
  details: [
    { id: 'details-agency', ledger: '4lm 7', text: 'the agency leads ' +
      'banners, buttons and details; the client is not asked',
    probes: [{ row: 'website-design', key: 'clientApproval',
      value: 'none', test: 'tools/flow-rows.test.mjs' }] },
  ],
  motion: [
    { id: 'motion-build', ledger: '4lm 6', text: 'motion is built only ' +
      'when the client chose a film or made 3D', probes: [
      fn(OW, 'onlyWhenProblems', OWT)] },
  ],
  build: [
    { id: 'build-done', ledger: '4lm 8', text: 'the build starts ' +
      'only after the signed steps and ends on a finished record',
    probes: [fn(LOOP, 'doneProblems', WFT),
      fn(LOOP, 'startProblems', WFT)] },
  ],
  hosting: [
    { id: 'hosting-ask', ledger: '4lo', text: 'where the site is ' +
      'hosted is asked and recorded on the job', probes: [fn(
      `${MK}job-launch.ts`, 'marketingRecordHosting',
      `${MT}job-launch.test.ts`)] },
    { id: 'hosting-connect', ledger: '4lo', text: 'a way to connect and ' +
      'host on Cloudflare, a UAE registrar, GoDaddy or other',
    probes: [fn(`${DC}src/hosting-next.ts`, 'marketingConnectNext',
      `${DC}tests/connect-paths.test.ts`), fn(
      'packages/site-deploy/src/connect.ts', 'connectPath',
      `${DC}tests/connect-paths.test.ts`)] },
    { id: 'host-grant', ledger: '4mb', text: 'the client presses one ' +
      'link and grants access (Domain Connect, OAuth, scoped token, ' +
      'invite or manual steps), with a scope and an expiry',
    probes: [fn(`${DC}src/link.ts`, 'marketingGrantLink',
      `${DC}tests/link.test.ts`), fn(`${DC}src/grant.ts`,
      'marketingOpenGrant', `${DC}tests/grant.test.ts`)] },
    { id: 'host-set', ledger: '4mb', text: 'the agent changes DNS and ' +
      'hosting only through an active grant, every change logged',
    probes: [fn(`${DC}src/grant.ts`, 'marketingAuthorise',
      `${DC}tests/grant.test.ts`), fn(`${DC}src/grant.ts`,
      'marketingRecordChange', `${DC}tests/grant.test.ts`)] },
    { id: 'guide-have', ledger: '4mb', text: 'the provider is found from ' +
      'the domain\'s name servers and the route and steps are chosen ' +
      'for it', probes: [fn(`${DC}src/discover.ts`, 'marketingDiscover',
      `${DC}tests/discover.test.ts`), fn(`${DC}src/guide.ts`,
      'marketingGuideByNameServers', `${DC}tests/guide.test.ts`),
    fn(`${DC}src/route.ts`, 'marketingRoute',
      `${DC}tests/route.test.ts`)] },
    { id: 'guide-build', ledger: '4mb', text: 'a provider with no guide ' +
      'gets one task to build it from its help pages, checked, and the ' +
      'checked guides are kept', probes: [{ ...fn(`${DC}src/guide-task.ts`,
      'marketingNeedGuide', `${DC}tests/guide-build.test.ts`),
    says: 'opens one task' }, fn(`${DC}src/guide-task.ts`,
      'marketingKeptGuides', `${DC}tests/guide-build.test.ts`)] },
    { id: 'host-guide', ledger: '4mb', text: 'until providers approve us, ' +
      'the client gets that provider\'s guide (English and Arabic, ' +
      'their exact records, a picture per step)', probes: [fn(
      `${DC}src/guide.ts`, 'marketingSetupGuide',
      `${DC}tests/guide.test.ts`)] },
    { id: 'host-verify', ledger: '4mb', text: 'the agent checks the DNS ' +
      'records and the live site and says what is wrong',
    probes: [fn('packages/site-deploy/src/resolve-check.ts',
      'recordProblems', 'packages/site-deploy/tests/live.test.ts'),
    fn('packages/site-deploy/src/live-check.ts', 'liveCheck',
      'packages/site-deploy/tests/live.test.ts')] },
    { id: 'host-revoke', ledger: '4mb', text: 'the grant is revoked or ' +
      'left to expire when the job is delivered', probes: [fn(
      `${DC}src/grant.ts`, 'marketingRevoke', `${DC}tests/grant.test.ts`),
    fn(`${DC}src/check.ts`, 'marketingCloseGrant',
      `${DC}tests/check.test.ts`)] },
  ],
  adjustments: [
    { id: 'adjust-record', ledger: '4lo', text: 'each adjustment ' +
      'round is asked and done on a record', probes: [fn(
      `${MK}job-launch.ts`, 'marketingAskAdjustment',
      `${MT}job-launch.test.ts`)] },
    { id: 'adjust-chat', ledger: '4lo', text: 'the client asks in the ' +
      'chat; the request is said back, confirmed, made by the maker and ' +
      'reviewed', probes: [{ ...fn(`${MK}adjust-chat.ts`,
      'marketingAdjustChat', `${MT}adjust-chat.test.ts`),
    says: 'runs the whole chain' }] },
  ],
  'live-deploy': [
    { id: 'live-needs', ledger: '4lo', text: 'the launch needs the ' +
      'hosting record, the final approval and a live check recorded',
    probes: [{ row: 'website-launch', key: 'needsRecords',
      value: 'final-approval', test: 'tools/flow-rows.test.mjs' }] },
    { id: 'live-record-calls', ledger: '4lo', text: 'the client\'s ' +
      'final approval and the live check are filed by code the flow ' +
      'calls', probes: [fn(`${MK}job-launch.ts`, 'marketingFinalApproval',
      `${MT}job-launch.test.ts`), fn(`${MK}job-launch.ts`,
      'marketingFileLiveCheck', `${MT}job-launch.test.ts`)] },
    { id: 'live-check', ledger: '4lo', text: 'the live site is ' +
      'checked after the deploy', probes: [fn('packages/site-deploy/' +
      'src/live-check.ts', 'liveCheck', 'packages/site-deploy/tests/' +
      'live.test.ts')] },
    { id: 'live-publish', ledger: '4lo', text: 'the site is deployed ' +
      'live, not only files handed over', probes: [fn('packages/' +
      'site-deploy/src/golive.ts', 'goLive', 'packages/site-deploy/' +
      'tests/golive.test.ts')] },
  ],
};
