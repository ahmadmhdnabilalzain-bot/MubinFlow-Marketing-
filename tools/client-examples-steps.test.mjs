// LEDGER 5dv: every step a model call carries on an order, from the
// code's own list (org/action-steps.json), in all five services: the
// prompt the door builds holds the client's example with what they like,
// or says to choose and say why. A step left out is named with why.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { stepTable } from './lib/action-steps.mjs';
import { assemble, REPO } from './lib/model-door.mjs';
import { orderPorts } from './lib/logo-ports-order.mjs';
import { orderContext } from './lib/order-context.mjs';
import { marketingExamplesBlock }
  from '../packages/contract/src/marketing-examples.ts';

// the step's own name, or all under a prefix: why it has no examples
const WITHOUT = [
  [/^intake\//, 'the chat itself: no order is signed yet'],
  [/^(client-brief|assessment-website)$/, 'writes the brief to be '
    + 'signed: the chat already holds the examples'],
  [/^social-stranger$/, 'reads blind, as a stranger'],
  [/^social-buyer$/, 'reads blind, as the buyer'],
];
const SERVICES = ['website', 'logo-identity', 'organic-social',
  'paid-social', 'search-optimisation'];
const NAME = 'Atlas Jewellers', LIKE = 'the slow pictures';

const orderIn = (root, id, benchmarks) => {
  const dir = path.join(root, id);
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'client-brief.json'),
    JSON.stringify({ envelope: { artifact: 'client-brief', client: id,
      version: 1, date: '2026-12-25', author: 'client-onboarding',
      status: 'signed-off', signOff: { by: 'x', date: '2026-12-25' },
      clientApproval: { name: 'x', role: 'client', date: '2026-12-25',
        proof: 'typed yes' } }, body: {} }));
  fs.writeFileSync(path.join(dir, 'order.json'),
    JSON.stringify({ orderId: id, amendments: [], benchmarks }));
  return id;
};
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'steps-'));
const planted = orderIn(root, 'with', [{ id: 'b1', named: NAME,
  like: LIKE }]);
const none = orderIn(root, 'without', []);
const steps = Object.entries(stepTable().steps);
const judged = steps.filter(([id]) => !WITHOUT.some(([re]) => re.test(id)));

const built = (service, step, order) => {
  const k = assemble('copywriter', REPO, { service, step, order,
    jobsRoot: root, blind: /blind|stranger|buyer/.test(step) });
  return k.text;
};

test('the list of steps left out names real steps only', () => {
  for (const [re, why] of WITHOUT) {
    assert.ok(steps.some(([id]) => re.test(id)), `${re} matches nothing`);
    assert.ok(why.length > 10);
  }
});

for (const service of SERVICES) {
  test(`${service}: every maker and judge step reads the examples`, () => {
    const lacking = judged.filter(([id]) => {
      const a = built(service, id, planted);
      const b = built(service, id, none);
      return !(a.includes(NAME) && a.includes(LIKE)
        && a.includes('ours must stand above') && /never copy/i.test(a)
        && a.includes('is anything copied')
        && b.includes('say what you chose and why'));
    }).map(([id]) => id);
    assert.deepEqual(lacking, [], `of ${judged.length} steps`);
  });
}

// the logo job's own brief is written here; its seats read it through
// the door, and its design calls through the job's order file
test('the logo job: the signed brief and the order file carry them', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-ex-'));
  const block = marketingExamplesBlock([{ named: NAME, like: LIKE }]);
  orderPorts({ dir, job: 'o1', brief: { names: 'Demo',
    clientExamples: block }, sheet: { tradeName: { en: 'Demo' },
    about: { en: 'x' } }, signed: { text: 'the brief', name: 'x',
    said: 'yes', by: 'account-manager', date: '2026-12-25' } });
  const seat = assemble('logo-designer', REPO, { order: 'o1',
    jobsRoot: path.join(dir, 'job'), service: 'logo-identity',
    step: 'logo' }).text;
  const call = orderContext(JSON.parse(fs.readFileSync(path.join(dir,
    'order-file', 'order.json'), 'utf8')));
  for (const text of [seat, call]) {
    assert.ok(text.includes(NAME) && text.includes(LIKE), 'examples');
    assert.ok(!text.includes('named no example'));
  }
});
