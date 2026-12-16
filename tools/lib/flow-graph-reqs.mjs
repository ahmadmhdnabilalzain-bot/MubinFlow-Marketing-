// Requirements of the chart's splits, loops and approvals (LEDGER
// 4lx), beside those of the steps in flow-map-reqs.mjs. Same rule: a
// probe names the code and the test that imports and calls it; none
// named means the chart draws it red, "missing".
const MK = 'packages/marketing/src/marketing/services/';
const CHAT = 'packages/marketing/tests/marketing/services/intake-chat.test.ts';
const OW = 'tools/lib/order-wiring.mjs';
const OWT = 'tools/order-wiring.test.mjs';
const LOOP = 'tools/lib/step-loop.mjs';
const WFT = 'tools/website-flow.test.mjs';
const INTAKE = 'tools/lib/intake-gate.mjs';
const INTAKET = 'tools/visual-flow-intake.test.mjs';
const fn = (file, name, test) => ({ file, fn: name, test });
const row = (r, key, value, test) => ({ row: r, key, value, test });

export const GREQS = [
  { id: 'enough-decision', ledger: '4lq', text: 'a second agent\'s ' +
    'yes or no on the brief decides whether the chat hands over',
  probes: [fn(`${MK}intake-chat.ts`, 'marketingIntakeChat', CHAT),
    fn(INTAKE, 'signedIntakeProblems', INTAKET)] },
  { id: 'enough-loop', ledger: '4lq', text: 'on a no, the reviewer\'s ' +
    'gaps go back to the chat agent, which asks again',
  probes: [fn(`${MK}intake-chat.ts`, 'marketingIntakeChat', CHAT)] },
  { id: 'site-decision', ledger: '4ls', text: 'the intake records ' +
    'upgrade or new, and the lifecycle holds the survey for an upgrade',
  probes: [fn(OW, 'jobConditions', OWT),
    fn(INTAKE, 'signedIntakeProblems', INTAKET)] },
  { id: 'logo-decision', ledger: '4lu', text: 'the brand source is ' +
    'existing or none, and none sets the brand-is-none condition',
  probes: [fn('tools/lib/brand-source.mjs', 'brandConditions',
    'tools/brand-source.test.mjs')] },
  { id: 'concepts-loop', ledger: '4kz', text: 'a concept set with ' +
    'unfit concepts, open comments or fewer than five approved is ' +
    'refused until fixed or replaced',
  probes: [fn(LOOP, 'conceptLoopProblems', WFT)] },
  { id: 'pictures-loop', ledger: '4kq', text: 'a picture that is not ' +
    'premium cannot be chosen: it returns', probes: [fn(LOOP,
    'chosenProblems', WFT)] },
  { id: 'changes-loop', ledger: '4lo', text: 'each adjustment is a ' +
    'logged patch round, flagged past the limit', probes: [
    fn('tools/lib/step-gates.mjs', 'patchProblems',
      'tools/flow-gates.test.mjs')] },
  { id: 'ok-brand-client', ledger: '4lx', text: 'an existing brand ' +
    'counts only when the client confirmed it', probes: [fn(
    'tools/lib/brand-source.mjs', 'brandConditions',
    'tools/brand-source.test.mjs')] },
  { id: 'ok-grant-client', ledger: '4mb', text: 'the client\'s grant is ' +
    'recorded with its scope and expiry', probes: [fn(
    'packages/domain-connect/src/grant.ts', 'marketingOpenGrant',
    'packages/domain-connect/tests/grant.test.ts')] },
  { id: 'verify-loop', ledger: '4mb', text: 'records or site wrong: the ' +
    'client is told what is wrong and does the step again',
  probes: [fn('packages/domain-connect/src/plain.ts',
    'marketingPlainProblems', 'packages/domain-connect/tests/plain.test.ts')] },
  { id: 'ok-brief-client', ledger: '4lm 1', text: 'the client confirms ' +
    'the brief', probes: [fn(INTAKE, 'signedIntakeProblems', INTAKET)] },
  { id: 'ok-brief-reviewer', ledger: '4lq', text: 'the reviewer\'s ' +
    'yes is recorded with the brief', probes: [fn(INTAKE,
    'signedIntakeProblems', INTAKET)] },
  { id: 'ok-logo-client', ledger: '4lu', text: 'the client approves ' +
    'the logo routes', probes: [row('logo-routes', 'clientApproval',
    'always', 'tools/flow-rows.test.mjs')] },
  { id: 'ok-pictures-director', ledger: '4lo', text: 'the creative ' +
    'director alone approves the pictures', probes: [fn(LOOP,
    'approvalProblems', WFT)] },
  { id: 'ok-pick-client', ledger: '4lo', text: 'the client\'s pick ' +
    'is recorded', probes: [fn(LOOP, 'pickProblems', WFT)] },
  { id: 'ok-motion-client', ledger: '4lo', text: 'the client makes the ' +
    'motion choice', probes: [fn(OW, 'motionChoiceProblems', OWT)] },
  { id: 'ok-copy-client', ledger: '4lm 7', text: 'the client approves ' +
    'the copy', probes: [row('website-copy', 'clientApproval', 'always',
    'tools/flow-rows.test.mjs')] },
  { id: 'ok-final-client', ledger: '4lo', text: 'the client\'s final ' +
    'approval is recorded', probes: [fn(`${MK}job-launch.ts`,
    'marketingFinalApproval', 'packages/marketing/tests/marketing/' +
    'job-launch.test.ts')] },
  { id: 'ok-launch-ops', ledger: '4lo', text: 'the operations manager ' +
    'signs off the launch', probes: [{ catalogue: 'website-launch',
    key: 'signOff', value: 'operations-manager',
    test: 'tools/flow-rows.test.mjs' }] },
];
