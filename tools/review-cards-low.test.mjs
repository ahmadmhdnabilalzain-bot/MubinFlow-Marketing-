// Review of the card path (W-REVIEW cards): the low findings. No paid call.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { readFaults } from './lib/card-preview-read.mjs';
import { cardsCommand } from './lib/cards-command.mjs';
import { standInAsk } from './lib/cards-standin.mjs';
import { ownOrder } from './lib/cards-test-kit.mjs';
import { gateCards } from './lib/concept-cards.mjs';
import { keptColourFaults } from './lib/gate-rules-card.mjs';
import { liveOnlyFaults } from './lib/live-only.mjs';
import { liftFor } from './lib/review-lift.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rev-low-'));

test('a rehearsal never overwrites a paid record', async () => {
  const out = path.join(tmp(), 'cards.json');
  fs.writeFileSync(out, '{"mode":"paid"}');
  const order = ownOrder();
  const log = console.log;
  const said = [];
  console.log = (s) => said.push(s);
  try {
    for (const opts of [{ rehearse: true, out }, { preflight: true, out }]) {
      await cardsCommand('o', opts, { read: () => order });
    }
  } finally { console.log = log; process.exitCode = 0; }
  assert.equal(fs.readFileSync(out, 'utf8'), '{"mode":"paid"}');
  assert.match(said.join(), /REFUSED/);
});

test('a short hex colour is held to the kept palette', () => {
  const order = { brand: { kind: 'existing', logo: { file: 'a.svg' },
    colours: [{ hex: 'FFFFFF' }, { hex: '10151C' }] } };
  assert.equal(keptColourFaults({ look: '#F00 on #10151C' }, 'x',
    order).length, 1);
  assert.deepEqual(keptColourFaults({ look: '#fff on #10151C' }, 'x',
    order), []);
});

test('a missing status mark is a fault of the picture', () => {
  const card = { headline: 'H one', lead: 'L two' };
  const facts = { products: [], actions: [], marks: ['Live'], rivals: [],
    footer: [] };
  assert.match(readFaults({ lines: ['H one', 'L two'] }, card, facts)
    .join(), /status mark "Live"/);
});

test('"launching soon" shows a later product', () => {
  const suite = { live: ['A'], next: [], coming: [] };
  for (const t of ['Payroll launching soon.', 'Arriving soon: more.']) {
    assert.equal(liveOnlyFaults({ id: 'x', t }, suite).length, 1, t);
  }
  const card = { headline: 'H', lead: 'L' };
  assert.match(readFaults({ lines: ['H', 'L', 'Launching soon'] }, card,
    { products: [], actions: [], marks: [], rivals: [], footer: [],
      liveOnly: true }).join(), /later product/);
});

test('the lift\'s words must be inside the owner\'s quotation', () => {
  const root = tmp();
  fs.writeFileSync(path.join(root, 'LEDGER.md'),
    '- **4zz** The lead says run every review. Owner: "not now".\n');
  const lift = (words) => liftFor({ reviewHold: { lifts: [{
    lifted_by: 'owner', date: 'd', words, ledger: '4zz', order: 'o',
    artifact: 'doc', version: 1, agent: 'cd' }] } }, { kind: 'sign-off',
    jobNumber: 'INT-o', artifact: 'doc', version: 1, agent: 'cd',
    runsDir: root }, root);
  assert.equal(lift('run every review'), null);
  assert.ok(lift('not now'));
});

test('a twin of two cards is named once, and stays', async () => {
  const order = ownOrder();
  const got = await standInAsk(order)({ task: '## Your lens: product-led' });
  const base = JSON.parse(got.text).cards[0];
  const one = 'amber basalt cedar delta ember flint granite harbour';
  const two = 'indigo juniper kestrel linen marble nickel onyx pewter';
  const card = (id, words) => ({ ...base, id, idea: words,
    headline: words,
    firstScreen: '{product:1} {product:2} {product:3}' });
  const { kept, again } = gateCards(order, [card('a', one),
    card('b', two), card('c', `${one} ${two}`)]);
  // the lead's ruling under 5br: a twin goes back, it is not refused
  assert.deepEqual(kept.map((c) => c.id), ['a', 'b', 'c']);
  assert.deepEqual(again.map((d) => d.id), ['c']);
});
