// Dry run of a realistic website order, paid through to the build
// (LEDGER 4qp, 4rd): the real flow state (`stateOf`), the real gates
// (`refusals`) and the real step tables, with scripted records and no
// model call, so nothing is paid. At every step it prints who moves it
// (an agent seat, or the client) and fails if any step names a person
// of ours. Run: node lab/w-b2-run/run.mjs > docs/verification/w-b2-run.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { stateOf } from '../../tools/lib/website-state.mjs';
import { conceptFingerprint } from '../../tools/lib/step-loop.mjs';
import { refusals } from '../../tools/visual-flow.mjs';
import { stepNameViolations, stepNamesIn }
  from '../../tools/lib/no-person-waits.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const orderSteps = fs.readFileSync(path.join(root, 'packages',
  'worker-service', 'src', 'order-steps.ts'), 'utf8');
const CLIENT = new Set(['intake', 'logo-job', 'pick',
  'website-motion-choice', 'payment', 'approve', 'hosting', 'launch']);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b2-'));
const put = (name, v) => {
  const f = path.join(tmp, name);
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
};
const concept = put('concept.json', { body: { landingConcepts: [],
  conceptReview: { job: 'agency-only' } } });
const preview = put('preview.json', { body: { fingerprint:
  conceptFingerprint([]), previews: [] } });

function walk(job) {
  const who = job === 'agency-only' ? 'our own site (the client is '
    + 'the owner, as client zero)' : 'a client job';
  console.log(`\n## ${who}: from paid to the build\n`);
  const order = { job, brand: { kind: 'existing' }, orderId: 'O-1',
    payments: [{ order: 'O-1', paid: true }], records: [], signed: [],
    picks: [] };
  const seen = [];
  for (let i = 0; i < 40; i += 1) {
    const { step } = stateOf(order, true);
    const who = CLIENT.has(step) ? 'the client' : 'an agent seat';
    console.log(`${String(i + 1).padStart(2)}. ${step.padEnd(26)} ${who}`);
    seen.push(step);
    if (step === 'website-build') return seen;
    const has = (a) => order.records.some((r) => r.artifact === a);
    if (step === 'council-record') {
      order.records.push({ artifact: step }); order.signed.push(step);
    } else if (step === 'website-concept') {
      if (!has(step)) order.records.push({ artifact: step,
        files: [concept] });
      else order.signed.push(step);
    } else if (step === 'concept-preview') {
      order.records.push({ artifact: step, files: [preview] });
    } else if (step === 'pick') {
      order.picks.push('c1');
      order.records.push({ artifact: 'website-concept-pictures' });
    } else if (step === 'website-motion-choice') {
      order.motion = 'still';
    } else if (step === 'website-concept-pictures') {
      order.records.push({ artifact: step }); order.signed.push(step);
    } else order.signed.push(step);
  }
  throw new Error('the walk did not reach the build');
}

const own = walk('agency-only');
const client = walk('client');
for (const [label, steps] of [['own', own], ['client', client]]) {
  const bad = stepNameViolations(steps);
  if (bad.length > 0) throw new Error(`${label}: ${bad.join('; ')}`);
}
console.log('\n## the gates on our own site (the real `refusals`)\n');
const pictures = { artifact: 'website-concept-pictures',
  role: 'generation-specialist', kind: 'make', orderFileVersion: 1 };
const before = refusals({ job: 'agency-only', signed: [], records: [] },
  pictures, undefined, [], 'generation-specialist');
console.log('pictures before the creative director signs the concept:');
for (const b of before.filter((x) => /sign/.test(x))) console.log(`  ${b}`);
if (!before.some((x) => /creative director has signed off/.test(x))) {
  throw new Error('pictures were not refused before the sign-off');
}
const names = stepNamesIn(orderSteps);
console.log(`\nstep names in the client tables: ${[...names].sort()
  .join(', ')}`);
if (stepNameViolations(names).length > 0) throw new Error('person step');
console.log('\nRESULT: no step of the order waits on a person of ours; '
  + 'every step is an agent seat or the client.');
