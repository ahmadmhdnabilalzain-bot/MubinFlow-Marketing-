// The wider amend and the read-back seat
// (audit of the post-intake flow). Model calls are stubbed throughout.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  amendProblems, amendmentsText, brandChangesOf, languagesOf, launchDateOf,
} from './lib/visual-flow-amend.mjs';
import {
  READ_BACK_SEAT, confirmReadBack, factsOf, readBack, readBackHolds,
} from './lib/read-back.mjs';
import { holdProblems } from './lib/order-holds.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'client-flow-'));
const AR = (t) => `ar: ${t} ٠`;

test('amend covers launch date, languages and brand items', () => {
  const ok = (c) => amendProblems('said', 'by', [c]);
  assert.deepEqual(ok({ kind: 'launch-date', action: 'change',
    to: '2099-01-15' }), []);
  assert.ok(ok({ kind: 'launch-date', action: 'change', to: '2001-01-01' })
    .some((p) => p.includes('past')));
  assert.ok(ok({ kind: 'launch-date', action: 'change', to: '15/01/2099' })
    .length > 0);
  assert.ok(ok({ kind: 'launch-date', action: 'remove', to: '2099-01-15' })
    .length > 0);
  assert.ok(amendProblems('s', 'b', [
    { kind: 'launch-date', action: 'change', to: '2099-01-15' },
    { kind: 'launch-date', action: 'change', to: '2099-02-15' }])
    .some((p) => p.includes('one launch date')));
  assert.deepEqual(ok({ kind: 'language', action: 'add', name: 'ur' }), []);
  assert.ok(ok({ kind: 'language', action: 'add', name: 'klingon' }).length);
  assert.deepEqual(ok({ kind: 'brand', action: 'change', name: 'tagline',
    to: 'Calm systems' }), []);
  assert.ok(ok({ kind: 'brand', action: 'change', name: 'tagline' }).length);
  assert.ok(ok({ kind: 'brand', action: 'change', name: 'smell',
    to: 'x' }).length);
});

test('amendments are read back as the order\'s facts', () => {
  const order = { amendments: [{ date: '2099-01-01', by: 'c', said: 's',
    changes: [{ kind: 'launch-date', action: 'change', name: 'launch date',
      to: '2099-03-01' }, { kind: 'language', action: 'add', name: 'ur' },
    { kind: 'language', action: 'remove', name: 'en' }, { kind: 'brand',
      action: 'change', name: 'tagline', to: 'Calm', was: 'Loud' }] }] };
  assert.equal(launchDateOf(order), '2099-03-01');
  // LEDGER 5bf: what the client takes out is out
  assert.deepEqual(languagesOf(order, ['en', 'ar']).sort(), ['ar', 'ur']);
  assert.equal(brandChangesOf(order)[0].to, 'Calm');
  assert.match(amendmentsText(order), /\(to "Calm"\)/);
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
  return { client: 'fictional', intake: { kind: 'chat', file: f },
    readBackRequired: true, ...extra };
}
const GOOD = { languages: ['en', 'ar'], colours: ['10151C', 'F7C948'],
  brandKind: 'existing', deliverableCount: 2, launchDate: null, live: [],
  coming: [] };
const PAGE = { en: 'Your site has a Home page and a Contact page in English '
  + 'and Arabic, full right-to-left, using the colours 10151C and F7C948 '
  + 'from your own logo.',
ar: 'موقعكم يضم صفحة رئيسية وصفحة تواصل بالعربية والإنجليزية، من اليمين '
  + 'إلى اليسار، بالألوان 10151C و F7C948 من شعاركم.' };
// the reader's page, and the account manager's yes on taking it
const asking = (answer) => ({ ask: async (a) => ({ text:
  a.system.includes('Confirm or not')
    ? '{"settled":true,"words":"I take the page."}'
    : JSON.stringify(answer) }) });

test('the seat is not the signer of the brief or the read', () => {
  assert.ok(!['account-manager', 'client-onboarding', 'marketing-strategist']
    .includes(READ_BACK_SEAT));
});

test('read-back: facts agree, the page goes to the client', async () => {
  const order = signedOrder();
  assert.match(holdProblems(order, 'business-read')[0], /no read-back/);
  assert.deepEqual(holdProblems(order, 'client-brief'), []);
  assert.deepEqual(factsOf(order).colours, ['10151C', 'F7C948']);
  const r = await readBack(order, asking({ summary: PAGE, facts: GOOD }));
  assert.equal(r.readBack.status, 'awaiting-client');
  assert.equal(r.order.clientQueue[0].kind, 'read-back');
  assert.match(holdProblems(r.order, 'business-read')[0], /not yet confirm/);
  const no = confirmReadBack(r.order, 'banana', 'c', () => false);
  assert.ok(no.problems);
  const yes = confirmReadBack(r.order, 'Confirmed', 'The owner', () => true);
  assert.equal(yes.order.readBack.status, 'confirmed');
  assert.deepEqual(holdProblems(yes.order, 'business-read'), []);
  // the brief moves after the client confirmed: held again
  const moved = { ...yes.order, amendments: [{ date: 'd', by: 'c', said: 's',
    changes: [{ kind: 'language', action: 'add', name: 'ur' }] }] };
  assert.match(readBackHolds(moved, 'website-concept')[0], /changed/);
});

test('read-back: a mis-heard fact holds the order', async () => {
  const order = signedOrder();
  const heard = { ...GOOD, languages: ['en'], deliverableCount: 3 };
  const r = await readBack(order, asking({ summary: PAGE, facts: heard }));
  assert.equal(r.readBack.status, 'held');
  assert.deepEqual(r.readBack.diff.map((d) => d.fact),
    ['languages', 'deliverableCount']);
  assert.equal(r.order.clientQueue, undefined, 'nothing reaches the client');
  assert.match(holdProblems(r.order, 'website-concept')[0], /disagrees/);
  assert.ok(confirmReadBack(r.order, 'Confirmed', 'c', () => true).problems);
});

test('read-back: a page that skips a fact or runs long is held', async () => {
  const order = signedOrder();
  const thin = { en: 'Your site has two pages in English and Arabic, with '
    + 'a calm look and your own logo, nothing more than that.', ar: PAGE.ar };
  const a = await readBack(order, asking({ summary: thin, facts: GOOD }));
  assert.equal(a.readBack.status, 'held');
  assert.ok(a.readBack.faults.some((f) => f.includes('F7C948')));
  const long = { en: `${PAGE.en} ${'word '.repeat(400)}`, ar: PAGE.ar };
  const b = await readBack(order, asking({ summary: long, facts: GOOD }));
  assert.ok(b.readBack.faults.some((f) => f.includes('over one page')));
  const c = await readBack(order, { ask: async () => ({ text: 'sorry' }) });
  assert.ok(c.problems);
});

// LEDGER 4re: concept steps are held on an unpaid order, so this is read
// on a paid one (the verified event, as the fixture)
const PAID = { orderId: 'o-1', payments: [{ order: 'o-1', paid: true }] };

test('an order with no read-back on file is never held by it', () => {
  assert.deepEqual(holdProblems({ client: 'x', ...PAID }, 'website-concept'),
    []);
});

const tool = path.join(root, 'tools/visual-flow.mjs');
const flow = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8' });

test('through the flow: an amendment widens the order',
  () => {
    const file = path.join(dir, 'o1', 'order.json');
    fs.mkdirSync(path.dirname(file));
    const brief = path.join(dir, 'brief.md');
    fs.writeFileSync(brief, '# a written brief');
    const i = flow('init', file, '--job', 'agency-only', '--stand-in-brief',
      brief, '--sector', 'consultancy', '--languages', 'en,ar');
    assert.equal(i.status, 0, i.stdout + i.stderr);
    const cf = path.join(dir, 'c.json');
    fs.writeFileSync(cf, JSON.stringify({ changes: [{ kind: 'launch-date',
      action: 'change', to: '2099-06-01' }, { kind: 'brand', action:
        'change', name: 'tagline', to: 'Calm systems' }] }));
    const am = flow('amend', file, '--said', 'launch in June', '--by',
      'The owner', '--changes', cf);
    assert.equal(am.status, 0, am.stdout + am.stderr);
    const e = JSON.parse(fs.readFileSync(file, 'utf8')).amendments[0];
    assert.equal(e.changes[0].name, 'launch date');
    assert.equal(e.changes[0].to, '2099-06-01');
  });
