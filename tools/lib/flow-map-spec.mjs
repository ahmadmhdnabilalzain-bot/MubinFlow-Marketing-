// The website job as the owner described it (LEDGER 4lm), step by
// step. Only the shape lives here: which artifact a step is, which
// code gate refuses a skipped step, and where 4lm asks for something
// the code lacks. Every fact about roles, needs and packs is read from
// the code by tools/flow-map.mjs, never written here.
const LOOP = 'tools/lib/step-loop.mjs';
const GATES = 'tools/lib/step-gates.mjs';
const LIFE = 'tools/lib/lifecycle.mjs';
const READ = 'tools/lib/business-read.mjs';
const sl = (fn) => ({ file: LOOP, fn });
const needs = sl('startProblems');
const chain = sl('chainProblems');

export const STEPS = [
  { id: 'sign-up', title: 'Client signs up and picks the service',
    actors: ['client'], artifacts: [], inCode: false,
    reason: '4lm 1: no sign-up or service-pick code exists; the ' +
      'website service is only a row in org/services.json',
    clientSees: 'the sign-up page', gates: [] },
  { id: 'intake', title: 'Intake chat gathers the brief, site studied',
    artifacts: ['client-brief', 'assessment-website'], inCode: true,
    note: '4lm 2: the site is studied in the chat; the code makes it ' +
      'a signed assessment that the website brief needs',
    notInCode: ['the intake chat itself: no chat code in this ' +
      'repository; the brief is a document an agent writes'],
    clientSees: 'the intake questions; approves the brief',
    gates: [{ file: GATES, fn: 'orderFileProblems' },
      { file: READ, fn: 'businessReadProblems' },
      { file: READ, fn: 'ownerQuestionProblems' }, needs,
      { file: LIFE, fn: 'checkLifecycle' }] },
  { id: 'strategy-chain', title: 'Strategy, brand and direction signed',
    artifacts: ['research-dossier', 'marketing-strategy',
      'brand-guidelines', 'creative-direction', 'website-brief'],
    inCode: true, note: 'in code, not named in 4lm',
    clientSees: 'strategy and brand are shown for approval',
    gates: [chain, { file: LIFE, fn: 'checkLifecycle' }] },
  { id: 'council', title: 'A council of agents on different models ' +
    'brainstorms', artifacts: [], inCode: false,
    reason: '4lm 3: one agent (the creative director, one model) ' +
      'writes the concepts; no council or model mix exists',
    clientSees: 'nothing', gates: [] },
  { id: 'concepts', title: 'Five landing concepts drafted',
    artifacts: ['website-concept'], inCode: true,
    notInCode: ['the 1 to 2 minute (5 at most) limit of 4lm 4: no ' +
      'timer or limit on the concept step'],
    clientSees: 'no concept on a client job (the director approves)',
    gates: [chain, sl('conceptProblems'), sl('conceptLoopProblems'),
      sl('citeProblems'), sl('conceptReviewProblems'),
      sl('conceptFingerprint')] },
  { id: 'pictures', title: 'Prompts, then the five pictures made',
    artifacts: ['website-concept-pictures'], inCode: true,
    clientSees: 'a watermarked preview only, until paid and approved',
    gates: [needs, sl('approvalProblems'), sl('selfSignProblems'),
      sl('chosenProblems'), sl('sendProblems'),
      { file: 'tools/lib/watermark.mjs', fn: 'makePreview' }] },
  { id: 'client-pick', title: 'The client picks one picture',
    artifacts: [], actors: ['client'], inCode: true,
    clientSees: 'the five previews, puts them in order',
    gates: [sl('pickProblems')] },
  { id: 'motion-choice', title: 'Static, 3D or animated asked',
    artifacts: [], actors: ['client'], inCode: false,
    reason: '4lm 6: website-motion is a make step; no question to ' +
      'the client and no static, 3D or animated choice is recorded',
    clientSees: 'the question', gates: [] },
  { id: 'payment', title: 'The client pays, then the build starts',
    artifacts: [], actors: ['client'], inCode: false,
    reason: '4lo: no payment code and no gate refuses the build or ' +
      'the set before payment; only the order.paid flag of ' +
      'tools/visual-flow.mjs, read by sendProblems for clean pictures',
    clientSees: 'the invoice and the payment page',
    gates: [sl('sendProblems')] },
  { id: 'details', title: 'Copy, visual set and design details',
    artifacts: ['website-copy', 'website-visuals', 'website-design'],
    inCode: true,
    clientSees: 'copy is approved by the client; the rest is not',
    gates: [needs, sl('approvalProblems'), sl('openPoints'),
      { file: LIFE, fn: 'checkLifecycle' }] },
  { id: 'motion', title: 'Motion built on the approved design',
    artifacts: ['website-motion'], inCode: true,
    clientSees: 'nothing until the build',
    gates: [needs, sl('approvalProblems')] },
  { id: 'build', title: 'The website is built',
    artifacts: ['website-build'], inCode: true,
    clientSees: 'a staging link',
    gates: [needs, sl('doneProblems'),
      { file: GATES, fn: 'patchProblems' }] },
  { id: 'hosting', title: 'Where the site is hosted is asked and ' +
    'connected', artifacts: [], actors: ['client'], inCode: false,
    reason: '4lo: no hosting question, no connection code and no ' +
      'record of the host (Cloudflare, a UAE registrar, GoDaddy)',
    clientSees: 'the hosting question', gates: [] },
  { id: 'adjustments', title: 'Minor adjustments asked in the chat',
    artifacts: [], actors: ['client'], inCode: false,
    reason: '4lo: no adjustment loop in the chat; patch rounds are ' +
      'logged on a step record (patchProblems) and change-order is ' +
      'a scope change, not a chat fix',
    clientSees: 'the fixes, in the chat',
    gates: [{ file: GATES, fn: 'patchProblems' }] },
  { id: 'live-deploy', title: 'QA, final approval, then deployed live',
    artifacts: ['qa-report', 'website-launch'], inCode: true,
    notInCode: ['the deploy itself: nothing in tools/ publishes the ' +
      'site; website-launch is a signed record'],
    clientSees: 'approves the launch',
    gates: [needs, sl('doneProblems'),
      { file: LIFE, fn: 'checkLifecycle' }] },
];

// Rules files by folder or name, counted per pack.
export const RULE_FOLDERS = ['checklists', 'frameworks', 'playbooks'];
export const RULE_NAME = /rule|ban|never|dont|do-/i;

// The shared website pack every role on the path should carry
// (LEDGER 4lp).
export const WEBSITE_GUIDE = 'website-guide';
