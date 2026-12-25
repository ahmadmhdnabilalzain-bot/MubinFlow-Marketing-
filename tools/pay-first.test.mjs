// LEDGER 4re: the client pays in full once the intake is complete and
// the brief confirmed, before any concept; no concept work starts on an
// unpaid order. Each rule here has a planted violation that is caught.
import './lib/gate-testkit.mjs';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { receiveEvent } from './payment-event.fixture.mjs';
import { holdProblems } from './lib/order-holds.mjs';
import { refusals } from './visual-flow.mjs';
import { makeProblems } from './lib/make-rules.mjs';
import { confirmReadBack, factsOf, readBack } from './lib/read-back.mjs';
import { stateOf, websiteOrderPort } from './lib/website-order-port.mjs';
import {
  askProblems, CONCEPT_STEPS, mustAskPayment, payHolds, paymentOwed,
} from './lib/pay-first.mjs';
import { openOrder } from './lib/make-testkit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pay-first-'));
const run = (...a) => spawnSync('node', [tool, ...a],
  { encoding: 'utf8' });
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const UNPAID = /REFUSED .*unpaid-order/;
// the CLI is a child process: the paused gate (4tr) refuses first
const REFUSED = /REFUSED .*(unpaid-order|4tr)/;

/** Every refusal of a concept step on this order, from each entry
 * point: the hold list, the record gate and the order port. */
async function entryRefusals(file) {
  const o = read(file);
  const port = websiteOrderPort('c', { x: file }, null, true);
  const out = [];
  for (const s of CONCEPT_STEPS) {
    if (holdProblems(o, s).some((p) => /unpaid-order/.test(p))) {
      out.push(`hold:${s}`);
    }
    const why = refusals(o, { artifact: s, role: 'creative-director',
      kind: 'make', orderFileVersion: 1, points: [] }, undefined, [], 'x');
    if (why.some((p) => /unpaid-order/.test(p))) out.push(`record:${s}`);
    if (!(await port.maySpend('c', 'x', s)).ok) out.push(`port:${s}`);
  }
  return out;
}

test('4re: no concept work starts on an unpaid order', async () => {
  const file = openOrder(fs.mkdtempSync(path.join(dir, 'a-')), {},
    { unpaid: true });
  assert.equal(read(file).payments.length, 0);
  assert.equal(paymentOwed(read(file)), true);
  // each concept entry point, in process
  const want = CONCEPT_STEPS.flatMap((s) => [`hold:${s}`, `record:${s}`,
    `port:${s}`]);
  assert.deepEqual((await entryRefusals(file)).sort(), want.sort());
  // and through the real command: make, council, next
  for (const a of ['website-concept', 'concept-preview']) {
    const r = run('make', file, a, '--job-number', 'J1');
    assert.match(r.stdout, REFUSED, `${a}: ${r.stdout}`);
    assert.notEqual(r.status, 0);
  }
  assert.match(run('council', file).stdout, UNPAID);
  const next = run('next', file).stdout;
  assert.match(next, /unpaid-order|held/);
  assert.deepEqual(read(file).records, [], 'nothing was recorded');
});

test('4re: a spend rule on the order does not open concept work',
  async () => {
    const file = openOrder(fs.mkdtempSync(path.join(dir, 's-')), {},
      { unpaid: true });
    const o = read(file);
    fs.writeFileSync(file, JSON.stringify({ ...o, spend: { cap: 1 } }));
    const port = websiteOrderPort('c', { x: file }, null, true);
    for (const s of CONCEPT_STEPS) {
      assert.equal((await port.maySpend('c', 'x', s)).ok, false, s);
    }
    // the spend rule still serves a step that is not concept work
    assert.equal((await port.maySpend('c', 'x', 'website-visuals')).ok,
      true);
  });

test('4re: the verified payment opens the same entry points', async () => {
  const file = openOrder(fs.mkdtempSync(path.join(dir, 'b-')), {},
    { unpaid: true });
  receiveEvent(file);
  assert.deepEqual(await entryRefusals(file), []);
  const r = run('make', file, 'concept-preview', '--job-number', 'J1');
  assert.doesNotMatch(r.stdout, UNPAID);
});

test('4re planted: another order\'s payment, an unpaid record and a '
  + 'missing id do not open concept work', async () => {
  const base = read(openOrder(fs.mkdtempSync(path.join(dir, 'c-')), {},
    { unpaid: true }));
  const plants = [
    { ...base, payments: [{ order: 'other-order', paid: true }] },
    { ...base, payments: [{ order: base.orderId, paid: false }] },
    { ...base, orderId: undefined, payments: [{ order: undefined,
      paid: true }] }];
  for (const p of plants) {
    for (const s of CONCEPT_STEPS) {
      assert.match(payHolds(p, s)[0] ?? '', /unpaid-order/, s);
    }
  }
  // the control: the order's own payment opens them
  const own = { ...base, payments: [{ order: base.orderId, paid: true }] };
  for (const s of CONCEPT_STEPS) assert.deepEqual(payHolds(own, s), []);
  // and a step that is not concept work is never held for payment
  assert.deepEqual(payHolds(base, 'client-brief'), []);
});

test('4re planted: an entry point without the pay hold is caught', () => {
  const src = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  const guards = { 'tools/lib/order-holds.mjs': /payHolds\(order, step\)/,
    'tools/visual-flow.mjs': /payHolds\(order, rec\.artifact\)/,
    'tools/lib/website-steps.mjs': /payHolds\(order, step\)/ };
  const missing = (read) => Object.entries(guards).filter(([f, re]) =>
    !re.test(read(f))).map(([f]) => f);
  assert.deepEqual(missing(src), []);
  // plant: the hold removed from each file in turn
  for (const f of Object.keys(guards)) {
    const planted = (g) => (g === f ? src(g).replace(guards[g], 'x') : src(g));
    assert.deepEqual(missing(planted), [f]);
  }
  // the make rules read the one hold list
  assert.match(src('tools/lib/make-rules.mjs'), /holdProblems\(order,/);
  assert.equal(typeof makeProblems, 'function');
});

/** An order on a signed intake kept in the temp folder. */
function signedOrder(extra = {}) {
  const f = path.join(dir, `intake-${Math.random().toString(36)
    .slice(2)}.json`);
  fs.writeFileSync(f, JSON.stringify({ version: 2, brief: { Scope:
    'Home and Contact pages. English and Arabic (MSA), full RTL.' },
  deliverables: { list: ['Home page', 'Contact page'] },
  brandSource: { kind: 'existing', colours: [{ hex: '10151C' },
    { hex: 'F7C948' }] } }));
  return { client: 'fictional', orderId: 'o-9', payments: [],
    intake: { kind: 'chat', file: f }, signed: ['client-brief'],
    readBackRequired: true, ...extra };
}
const GOOD = { languages: ['en', 'ar'], colours: ['10151C', 'F7C948'],
  brandKind: 'existing', deliverableCount: 2, launchDate: null, live: [],
  coming: [] };
const PAGE = { en: 'Your site has a Home page and a Contact page in English '
  + 'and Arabic, full right-to-left, using the colours 10151C and '
  + 'F7C948 from your own logo.',
ar: 'موقعكم يضم صفحة رئيسية وصفحة تواصل بالعربية والإنجليزية من '
  + 'اليمين إلى اليسار بالألوان 10151C و F7C948 من شعاركم.' };
// the reader's page, and the account manager's yes on taking it
const asking = (a) => ({ ask: async (q) => ({ text:
  q.system.includes('Confirm or not')
    ? '{"settled":true,"words":"I take the page."}' : JSON.stringify(a) }) });

test('4re: payment is asked only after the brief is confirmed',
  async () => {
    const order = signedOrder();
    // no read-back yet: not asked
    assert.match(askProblems(order).join(' '), /not been read back/);
    assert.equal(mustAskPayment(order), false);
    assert.equal(stateOf({ ...order, signed: [] }).step === 'payment',
      false);
    // the page is with the client, not confirmed: not asked
    const r = await readBack(order, asking({ summary: PAGE, facts: GOOD }));
    assert.equal(r.readBack.status, 'awaiting-client');
    assert.match(askProblems(r.order).join(' '), /not yet confirm/);
    assert.equal(mustAskPayment(r.order), false);
    // a mis-heard fact holds it: not asked
    const heard = await readBack(order, asking({ summary: PAGE,
      facts: { ...GOOD, deliverableCount: 9 } }));
    assert.equal(heard.readBack.status, 'held');
    assert.equal(mustAskPayment(heard.order), false);
    // the brief unsigned: not asked even when confirmed
    const yes = confirmReadBack(r.order, 'Confirmed', 'The owner',
      () => true);
    assert.equal(mustAskPayment({ ...yes.order, signed: [] }), false);
    // confirmed on a signed brief: now it is asked
    assert.deepEqual(askProblems(yes.order), []);
    assert.equal(mustAskPayment(yes.order), true);
    // the brief moves after the client confirmed: not asked again
    const moved = { ...yes.order, amendments: [{ date: 'd', by: 'c',
      said: 's', changes: [{ kind: 'language', action: 'add',
        name: 'ur' }] }] };
    assert.equal(mustAskPayment(moved), false);
    // once paid, it is not asked again
    assert.equal(mustAskPayment({ ...yes.order, payments: [{ order: 'o-9',
      paid: true }] }), false);
  });

test('4re: the order\'s steps run intake, confirm, pay, then concepts',
  async () => {
    const file = openOrder(fs.mkdtempSync(path.join(dir, 'd-')), {},
      { unpaid: true });
    const step = () => stateOf(read(file)).step;
    const o = read(file);
    // the brief is signed, the read-back not yet made: the client
    // confirms the brief before any payment is asked
    o.signed = [...new Set([...(o.signed ?? []), 'client-brief',
      'council-record'])];
    delete o.readBack;
    delete o.readBackRequired;
    fs.writeFileSync(file, JSON.stringify(o));
    const first = stateOf(read(file)).step;
    assert.ok(['brief-confirm', 'payment'].includes(first), first);
    assert.notEqual(first, 'council-record');
    assert.notEqual(first, 'website-concept');
    assert.equal(first, 'brief-confirm', 'the brief comes first');
    assert.equal(typeof step(), 'string');
    // the read-back is confirmed: payment is asked next
    const facts = factsOf(read(file));
    const hex = facts.colours.join(' ');
    const page = { en: `Your brief, read back in plain words: the site `
      + `uses the colours ${hex} and the pages you listed.`,
    ar: `ملخص طلبكم كما فهمناه، والموقع يستخدم الألوان ${hex} `
      + 'والصفحات التي ذكرتموها في الطلب.' };
    const a = await readBack(read(file), asking({ summary: page, facts }));
    assert.ok(a.order, JSON.stringify(a.problems ?? a.readBack));
    const c = confirmReadBack(a.order, 'Confirmed', 'The owner',
      () => true);
    assert.ok(c.order, JSON.stringify(c.problems));
    fs.writeFileSync(file, JSON.stringify(c.order));
    assert.equal(step(), 'payment');
    // the verified payment comes in: the concept steps go on
    receiveEvent(file);
    assert.notEqual(step(), 'payment');
    assert.notEqual(step(), 'brief-confirm');
  });
