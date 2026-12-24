// Price table checks (LEDGER 4hj, 4ho, 4hq, 4hs, 4hz, 4gr, 4hp, 4fz,
// 4ch, 4hm). The engine mirror is checked in the engine tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { creatorPrice, shootPrice } from
  '../skills/quality-reviewer/scripts/creator-price.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const prices = () => json('org/prices.json');
const scope = () => json('org/service-scope.json');
const COST = 'skills/costing-analyst/';

// 5ca: no selling price is set, so every agreed item is held at 0 (unset)
const WANT = {
  'social-package-1': 0, 'social-package-2': 0, 'seo-geo': 0,
  'logo-identity': 0,
  website: 0, 'extra-card-name': 0,
};

export function priceProblems(p) {
  const out = [];
  const got = Object.fromEntries(p.items.map((i) => [i.id, i.price]));
  for (const [id, price] of Object.entries(WANT)) {
    if (got[id] !== price) out.push(`${id} must be ${price}, is ${got[id]}`);
  }
  for (const id of Object.keys(got)) {
    if (!(id in WANT)) out.push(`${id} is not an agreed item`);
  }
  if (p.vat !== 'none') out.push('a VAT line is held');
  if (JSON.stringify(p).match(/vat/gi)?.length !== 2) {
    out.push('VAT appears only as the "none" line');
  }
  for (const n of ['email-marketing', 'whatsapp-marketing']) {
    if (!p.notOffered.includes(n)) out.push(`${n} must be not offered`);
    if (p.items.some((i) => i.id.includes(n.split('-')[0]))) {
      out.push(`${n} must not be priced`);
    }
  }
  if (p.items.some((i) => i.id.includes('host'))) {
    out.push('hosting must not be priced: we sell none (4qt)');
  }
  if (p.talentMultiplier !== 1.2) out.push('talent is x 1.2');
  if ('otherMultiplier' in p) out.push('no fallback multiplier (4ml)');
  return out;
}

test('the table holds the agreed prices, no VAT, no email, no WhatsApp',
  () => assert.deepEqual(priceProblems(prices()), []));

test('a hosting line in the table is refused (4qt)', () => {
  const p = prices();
  p.items.push({ id: 'hosting', price: 500 });
  assert.ok(priceProblems(p).includes(
    'hosting must not be priced: we sell none (4qt)'));
});

test('the check fails on a wrong price, a VAT line, a priced email', () => {
  const bad = (f) => priceProblems(f(structuredClone(prices())));
  assert.ok(bad((p) => { p.items[0].price = 5000 * 5; return p; }).length);
  assert.ok(bad((p) => { p.items[2].price = 1500 * 20; return p; }).length);
  assert.ok(bad((p) => { p.vat = '5%'; return p; }).length);
  assert.ok(bad((p) => { p.items.push({ id: 'email', price: 1000 });
    return p; }).length);
  assert.ok(bad((p) => { p.notOffered = []; return p; }).length);
});

test('every priced service has a full-scope cost list (4hm)', () => {
  const have = new Map(scope().services.map((s) => [s.id, s]));
  for (const { id } of prices().items) {
    const s = have.get(id);
    assert.ok(s, `${id} has no scope entry`);
    assert.ok(s.lines.length >= 1, `${id} lists no cost lines`);
    const text = read(`${COST}frameworks/${s.source}`);
    assert.ok(text.includes(`## ${s.heading}`)
      || text.includes(`### ${s.heading}`),
    `${id}: heading "${s.heading}" is not in ${s.source}`);
  }
});

test('the pack no longer pins x 20 for campaigns (4gr)', () => {
  const skill = read(`${COST}SKILL.md`);
  assert.doesNotMatch(skill, /campaign work is cost x 20/i);
  assert.match(skill, /price held until its cost is measured \(4ro\)/);
  const t = read('tools/landed-scheduling-bundles.test.mjs');
  assert.doesNotMatch(t, /campaigns are x 20, not x 5/);
});

test('a talent line is price x 1.2 for every type (4hp, 4fz)', () => {
  for (const p of [300, 500, 2500, 5000, 10000]) {
    assert.equal(creatorPrice(p).client, p * 1.2);
    assert.equal(shootPrice([p]).client, p * 1.2);
  }
});
