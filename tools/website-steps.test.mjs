// The later steps of a website order as engine functions (LEDGER 4lc,
// 4qp): stubbed makers, no money, a copy of an order in a temp folder.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { allowance, BOUND, runBound } from './lib/website-steps.mjs';
import { stateOf, SEQUENCE } from './lib/website-state.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';

const PAID = { orderId: 'o1', payments: [{ order: 'o1', paid: true }] };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ws-'));
const orderAt = (extra) => ({ client: 'c', brand: { kind: 'existing' },
  signed: ['website-concept'], records: [{ artifact: 'council-record' },
    { artifact: 'website-concept' }, { artifact: 'concept-preview' }],
  orderVersion: 1, orderId: 'o-1',
  // LEDGER 4re: concept steps need the order paid
  payments: [{ order: 'o-1', paid: true }], ...extra });
const put = (o) => {
  const f = path.join(tmp(), 'order.json');
  fs.writeFileSync(f, JSON.stringify(o));
  return f;
};
const flowStub = (log, refuse = false) => ({ main: async (argv) => {
  log.push(argv[0]);
  if (refuse) { console.log('REFUSED stubbed gate'); process.exitCode = 1; }
} });

test('every later step is bound, in the flow\'s order', () => {
  const order = SEQUENCE.filter((s) => BOUND.includes(s));
  assert.deepEqual(order, ['floor-guidelines', 'website-concept-pictures',
    'website-visuals', 'website-design', 'website-motion',
    'website-build']);
});

test('ahead lists what follows, client moves included', () => {
  const s = stateOf(orderAt({}));
  assert.equal(s.step, 'website-concept-pictures');
  assert.deepEqual(s.ahead.slice(0, 2), ['pick', 'website-visuals']);
});

test('no spend allowance: a bound step refuses, its maker never runs',
  async () => {
    const ran = [];
    const f = put(orderAt({ payments: [] }));
    const r = await runBound('website-concept-pictures', { file: f,
      flow: flowStub(ran), makers: { 'website-concept-pictures':
        async () => { ran.push('maker'); return { records: [] }; } } });
    assert.equal(r.ok, false);
    assert.equal(r.code, 'not-connected');
    assert.deepEqual(ran, []);
    assert.equal(allowance(orderAt({ payments: [] })).ok, false);
  });

test('with an allowance the maker runs and the flow files its records',
  async () => {
    const ran = [];
    const f = put(orderAt({ spend: { cap: 'none' }, ...PAID }));
    const r = await runBound('website-concept-pictures', { file: f,
      flow: flowStub(ran), makers: { 'website-concept-pictures':
        async (c) => { ran.push(`maker:${c.limits.maxCostMicros > 6e6}`);
          return { records: [{ artifact: 'a' }, { artifact: 'a' }],
            doc: { body: {} } }; } } });
    assert.equal(r.ok, true);
    assert.deepEqual(ran, ['maker:true', 'step', 'step']);
  });

test('a step out of sequence is refused before any call', async () => {
  const ran = [];
  const f = put(orderAt({ spend: { cap: 5 }, ...PAID }));
  const r = await runBound('website-design', { file: f,
    flow: flowStub(ran), makers: { 'website-design':
      async () => { ran.push('maker'); return { records: [] }; } } });
  assert.equal(r.ok, false);
  assert.match(r.message, /out of sequence/);
  assert.deepEqual(ran, []);
});

test('the flow\'s refusal comes back as a failed step', async () => {
  const ran = [];
  const f = put(orderAt({ spend: { cap: 5 }, ...PAID }));
  const r = await runBound('website-concept-pictures', { file: f,
    flow: flowStub(ran, true), makers: { 'website-concept-pictures':
      async () => ({ records: [{ artifact: 'a' }] }) } });
  assert.equal(r.ok, false);
  assert.match(r.message, /stubbed gate/);
});

test('no maker connected: refused, not faked', async () => {
  const f = put(orderAt({ spend: { cap: 5 }, ...PAID }));
  const r = await runBound('website-concept-pictures', { file: f,
    flow: flowStub([]), makers: {} });
  assert.equal(r.code, 'not-connected');
  assert.match(r.message, /no maker/);
});

test('a filed step is not run again (re-tick is idempotent)', async () => {
  const ran = [];
  const f = put(orderAt({ spend: { cap: 5 }, ...PAID,
    signed: ['website-concept', 'website-concept-pictures'] }));
  const r = await runBound('website-concept-pictures', { file: f,
    flow: flowStub(ran), makers: { 'website-concept-pictures':
      async () => { ran.push('maker'); return { records: [] }; } } });
  assert.equal(r.ok, true);
  assert.deepEqual(ran, []);
});

test('the build waits for payment: the port holds it unpaid', async () => {
  const o = orderAt({ signed: ['website-concept',
    'website-concept-pictures', 'website-visuals', 'website-design'],
  records: [], picks: [1], motion: 'static', records_: 0,
  payments: [] });
  const f = put(o);
  const port = websiteOrderPort('c', { c: f }, flowStub([]), false, {});
  const may = await port.maySpend('c', 'c', 'website-build');
  assert.equal(may.ok, false);
});

test('dry mode runs nothing', async () => {
  const f = put(orderAt({ spend: { cap: 5 }, ...PAID }));
  const ran = [];
  const port = websiteOrderPort('c', { c: f }, flowStub(ran), true, {});
  const r = await port.run('c', 'c', 'website-concept-pictures');
  assert.equal(r.ok, true);
  assert.deepEqual(ran, []);
});

// LEDGER 4tr: the pre-make gate sees every visual step before any spend.
import { allowance as allow, VISUAL_KIND } from './lib/website-steps.mjs';
const paused = JSON.parse(fs.readFileSync(new URL(
  '../org/pre-make.json', import.meta.url), 'utf8'));
const lifted = { ...paused, visualMaking: { ...paused.visualMaking,
  paused: false }, requiredGuidelines: [] };

test('4tr: every visual step is refused by the pre-make gate while '
  + 'making is paused, before any spend', async () => {
  const order = { ...orderAt({ spend: { cap: 5 }, ...PAID }) };
  assert.equal(paused.visualMaking.paused, true, 'the real file');
  for (const step of Object.keys(VISUAL_KIND)) {
    const r = allow(order, step, { premake: paused });
    assert.equal(r.ok, false, step);
    assert.match(r.reason, /premake: 4tr/, step);
    assert.equal(allow(order, step, { premake: lifted,
      checklist: paused.requiredGuidelines }).ok, true, step);
  }
  const ran = [];
  const f = put(order);
  const r = await runBound('website-concept-pictures', { file: f,
    flow: flowStub(ran), premake: paused, makers: {
      'website-concept-pictures': async () => { ran.push('maker');
        return { records: [] }; } } });
  assert.equal(r.ok, false);
  assert.match(r.message, /4tr/);
  assert.deepEqual(ran, []);
});

test('4tn: the maker hands the guideline files to its seat and the plan '
  + 'lists them', async () => {
  const tasks = [];
  const f = put(orderAt({ spend: { cap: 5 }, ...PAID }));
  const r = await runBound('website-concept-pictures', { file: f,
    flow: flowStub([]), premake: lifted, makers: {
      'website-concept-pictures': async (c) => { tasks.push(c.guidelines);
        return { ok: false, code: 'x', message: 'stop' }; } } });
  assert.equal(r.message, 'stop');
  assert.deepEqual(tasks[0].files, lifted.requiredGuidelines);
  assert.match(tasks[0].text, /\[DATA guideline docs\/standards\/ui-bans/);
  assert.ok(tasks[0].text.length > 5000);
});

test('the floor guidelines are not a visual step: no pause', () => {
  assert.equal(VISUAL_KIND['floor-guidelines'], undefined);
  assert.equal(allow({ spend: { cap: 5 } }, 'floor-guidelines',
    { premake: paused }).ok, true);
});
