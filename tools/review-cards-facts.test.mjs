// Review of the card path (W-REVIEW cards): typed facts, rival names,
// the picture reader. No paid call.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { cardFacts } from './lib/card-preview.mjs';
import { readFaults } from './lib/card-preview-read.mjs';
import { slotFaults } from './lib/concept-slots.mjs';
import { CARD_GATES } from './lib/gate-rules-card.mjs';

const table = { brand: 'MubinFlow', facts: [],
  actions: { primary: 'Start Marketing', secondary: 'Book a demo' },
  products: [{ name: 'MubinFlow - Marketing', mark: 'Live' },
    { name: 'MubinFlow - Insurance Brokers', mark: 'Live' }] };
const faultsFor = (lead) => slotFaults({ id: 'x', lead }, table);

test('a brand or product typed in another form is refused', () => {
  for (const lead of ['MubinFlow runs it', 'Mubinflow runs it',
    'Try MubinFlow Marketing', 'Try MubinFlow \u2013 Marketing',
    'Insurance-Brokers work here']) {
    assert.notDeepEqual(faultsFor(lead), [], lead);
  }
  assert.deepEqual(faultsFor('{brand} runs {product:1}'), []);
});

test('a slot the table does not know is refused, never printed', () => {
  for (const lead of ['{product:0}', '{Product:1}', '{product: 1}',
    '{action:tertiary}', '{company}', 'a {product:1']) {
    assert.notDeepEqual(faultsFor(lead), [], lead);
  }
});

const rivalOrder = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-rivals-'));
  const file = path.join(dir, 'signed-intake.json');
  fs.writeFileSync(file, '{}');
  const list = path.join(dir, 'other-rivals.json');
  fs.writeFileSync(list, JSON.stringify({ rivals: [{
    name: 'Microsoft Dynamics 365' }], craft: [{ name: 'horizonx.so' }] }));
  return { intake: { file }, rivals: { file: list }, records: [],
    actions: [{ action: 'Book a visit', target: '/book' }] };
};

test('the benchmark and short rival names are refused in a card', () => {
  const gate = CARD_GATES.find((g) => g.id === 'card-rivals');
  for (const idea of ['Like HorizonX', 'Beats Dynamics 365']) {
    const got = gate.run({ order: rivalOrder(),
      body: { cards: [{ id: 'x', idea }] } });
    assert.equal(got.length, 1, idea);
  }
});

test('the reader is told every rival and the benchmark', () => {
  const names = cardFacts(rivalOrder()).rivals;
  for (const n of ['Microsoft Dynamics 365', 'Dynamics 365',
    'horizonx.so', 'horizonx']) assert.ok(names.includes(n), n);
});

const card = { headline: 'One system.', lead: 'MubinFlow is calm.' };
const facts = { brand: 'MubinFlow', actions: ['Book a demo'], marks: ['Live'],
  products: ['MubinFlow - Marketing'], rivals: [], liveOnly: true,
  domains: ['mubinflow.ae'],
  footer: ['DET Dubai Trader Licence No. 1633275', '\u00a9 2026 Q'] };
const read = (...extra) => readFaults({ logo: { differences: [] },
  lines: [card.headline, card.lead,
  'MubinFlow - Marketing', 'Book a demo', ...extra] }, card, facts);

test('the reader passes the right lettering', () => {
  assert.deepEqual(read('Live', 'MubinFlow', 'mubinflow.ae',
    'DET Dubai Trader Licence No. 1633275'), []);
});

test('the reader refuses a wrong licence, name or later mark', () => {
  for (const line of ['DET Dubai Trader Licence No. 163327',
    'DET 9999999', 'TRN 100200300400003', 'MubinFlow - Payroll',
    'MubinFlow Marketting', 'Coming soon', '+3 more']) {
    assert.notDeepEqual(read(line), [], line);
  }
});
