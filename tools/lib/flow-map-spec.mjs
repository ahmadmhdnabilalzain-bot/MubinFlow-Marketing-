// The website job as the owner described it (LEDGER 4lm, 4lo), step
// by step. Only the shape lives here: the order of the steps, which
// catalogue artifacts each makes, which code gate refuses a skipped
// step, and where the client is touched. What the code does is
// stated by the requirements in flow-map-reqs.mjs and checked by
// probes; every fact about roles, needs and packs is read from the
// code by tools/flow-map.mjs. No sentence here says "in code".
const LOOP = 'tools/lib/step-loop.mjs';
const GATES = 'tools/lib/step-gates.mjs';
const LIFE = 'tools/lib/lifecycle.mjs';
const READ = 'tools/lib/business-read.mjs';
const OW = 'tools/lib/order-wiring.mjs';
const PF = 'tools/lib/pay-first.mjs';
const INTAKE = 'tools/lib/intake-gate.mjs';
const sl = (fn) => ({ file: LOOP, fn });
const ow = (fn) => ({ file: OW, fn });
const needs = sl('startProblems');
const chain = sl('chainProblems');
const life = { file: LIFE, fn: 'checkLifecycle' };

export const STEPS = [
  { id: 'sign-up', title: 'Client signs up and picks the service',
    actors: ['client'], artifacts: [], clientSees: 'the sign-up page',
    gates: [] },
  { id: 'intake', title: 'Intake chat gathers the brief, site studied',
    artifacts: ['client-brief', 'assessment-website'],
    agents: ['client-onboarding', 'account-manager'],
    clientSees: 'the intake chat; confirms the brief',
    gates: [{ file: INTAKE, fn: 'intakeProblems' },
      { file: GATES, fn: 'orderFileProblems' },
      { file: READ, fn: 'businessReadProblems' },
      { file: READ, fn: 'ownerQuestionProblems' }, needs, life] },
  { id: 'strategy-chain', title: 'Strategy, brand and direction signed',
    artifacts: ['research-dossier', 'marketing-strategy',
      'brand-guidelines', 'creative-direction', 'website-brief'],
    clientSees: 'strategy and brand are shown for approval',
    gates: [chain, life] },
  { id: 'payment', title: 'The brief is confirmed, then the client ' +
    'pays in full, before any concept', artifacts: [], actors: ['client'],
  clientSees: 'the brief read back; then the payment page and invoice',
  gates: [{ file: PF, fn: 'askProblems' }, { file: PF, fn: 'payHolds' },
    ow('payProblems')] },
  { id: 'council', title: 'A council of agents on different models ' +
    'brainstorms', artifacts: ['council-record'],
    clientSees: 'nothing', gates: [ow('councilProblems')] },
  { id: 'concepts', title: 'Five landing concepts created, edited, ' +
    'checked and blind-tested', artifacts: ['website-concept'],
    clientSees: 'no concept on a client job (the director approves)',
    gates: [chain, { file: 'tools/lib/concept-wire.mjs',
      fn: 'directionFaults' }, { file: 'tools/lib/concept-wire.mjs',
      fn: 'narrowOf' }, sl('conceptProblems'), sl('conceptLoopProblems'),
      sl('citeProblems'), sl('conceptReviewProblems'),
      sl('conceptFingerprint')] },
  { id: 'previews', title: 'Each concept shown as an image, ' +
    'floor-judged', artifacts: ['concept-preview'],
  clientSees: 'no preview on a client job (the director\'s seat judges)',
  gates: [{ file: 'tools/lib/preview-prompt.mjs', fn: 'promptFaults' },
    { file: 'tools/lib/preview-flow.mjs', fn: 'signoffPreviewProblems' },
    needs, life] },
  { id: 'pictures', title: 'Prompts, then the five pictures made',
    artifacts: ['website-concept-pictures'],
    clientSees: 'a watermarked preview only, until paid and approved',
    gates: [needs, sl('approvalProblems'), sl('selfSignProblems'),
      sl('chosenProblems'), sl('sendProblems'),
      { file: 'tools/lib/watermark.mjs', fn: 'makePreview' }] },
  { id: 'client-pick', title: 'The client picks one picture',
    artifacts: [], actors: ['client'],
    clientSees: 'the previews the director passed; picks one',
    gates: [sl('pickProblems'), ow('designBuildProblems')] },
  { id: 'motion-choice', title: 'Live 3D, film or made 3D asked',
    artifacts: [], actors: ['client'], clientSees: 'the question',
    gates: [ow('motionChoiceProblems')] },
  { id: 'details', title: 'Copy, visual set and design details',
    artifacts: ['website-copy', 'website-visuals', 'website-design'],
    clientSees: 'copy is approved by the client; the rest is not',
    gates: [needs, sl('approvalProblems'), sl('openPoints'),
      ow('designBuildProblems'), life] },
  { id: 'motion', title: 'Motion built on the approved design',
    artifacts: ['website-motion'],
    clientSees: 'nothing until the build',
    gates: [needs, sl('approvalProblems'), ow('onlyWhenProblems')] },
  { id: 'build', title: 'The website is built',
    artifacts: ['website-build'], clientSees: 'a staging link',
    gates: [needs, sl('doneProblems'),
      { file: GATES, fn: 'patchProblems' }] },
  { id: 'hosting', title: 'Where the site is hosted is asked and ' +
    'connected', artifacts: [], actors: ['client'],
    clientSees: 'the hosting question', gates: [] },
  { id: 'adjustments', title: 'Minor adjustments asked in the chat',
    artifacts: [], actors: ['client'],
    clientSees: 'the fixes, in the chat',
    gates: [{ file: GATES, fn: 'patchProblems' }] },
  { id: 'live-deploy', title: 'QA, final approval, then deployed live',
    artifacts: ['qa-report', 'website-launch'],
    clientSees: 'approves the launch',
    gates: [needs, sl('doneProblems'), life] },
];

// Rules files by folder or name, counted per pack.
export const RULE_FOLDERS = ['checklists', 'frameworks', 'playbooks'];
export const RULE_NAME = /rule|ban|never|dont|do-/i;

// The shared website pack every role on the path should carry
// (LEDGER 4lp).
export const WEBSITE_GUIDE = 'website-guide';
