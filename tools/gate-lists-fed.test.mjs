// am-39: a gate may only check a list its step's input carries. The
// website-concept gates check the order's sector patterns (4xt), the
// language switch (am-19), the corrections format (4xl) and the whole
// offer (4xr); the maker's and the reviewer's input must state each.
import test from 'node:test';
import assert from 'node:assert/strict';
import { orderContext } from './lib/order-context.mjs';
import { conceptShared, reviewTask } from './lib/make-concept.mjs';

const NAMES = ['suite-first', 'industry-led', 'product-catalogue',
  'proof-wall', 'authority-badge', 'ai-front-door'];
const order = { client: 'x', sectorPatterns: { names: NAMES, ledger: '4xt' } };
const maker = () => `${orderContext(order)}\n\n${conceptShared([], 0,
  {}, {}, 's')}`;
const reviewer = () => reviewTask({}, null, {}, '', orderContext(order));

test('am-39: the maker sees every sector pattern the gate checks', () => {
  for (const n of NAMES) assert.ok(maker().includes(n), `maker: ${n}`);
});

test('am-39: the reviewer sees every sector pattern the gate checks', () => {
  for (const n of NAMES) assert.ok(reviewer().includes(n), `review: ${n}`);
});

test('am-39: the maker is told the other gate rules by name', () => {
  const t = maker();
  for (const rule of ['language switch', '{field, was, now, rule}',
    'whole offer', 'sectorPattern']) {
    assert.ok(t.toLowerCase().includes(rule.toLowerCase()), rule);
  }
});

test('am-39: an order with no pattern list says so, not a guess', () => {
  const t = orderContext({ client: 'x' });
  assert.match(t, /Sector patterns[^\n]*none recorded/);
});
