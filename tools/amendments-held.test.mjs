// An intake is never rewritten: what the client says after signing is an
// entry in the order's amendments, and every reader takes the order with
// each applied in turn. The signed order here is read, never written.
import { LIVE } from './lib/website-order.mjs';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { factsOf } from './lib/site-facts.mjs';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';

const order = JSON.parse(fs.readFileSync(new URL(
  `../${LIVE}/order.json`, import.meta.url)));
const later = (change) => ({ ...order, amendments: [...order.amendments,
  { date: '2026-12-24', by: 'client', said: 'planted for this test',
    changes: [change] }] });
// the suite is what the concept and brief read, the facts what the copy,
// the pages and the build read
const held = (o) => ({ suite: suiteRecordOf(o).live,
  site: factsOf(o).products });
const NEW = 'MubinFlow - Clinics';

test('a product added after signing reaches every reader', () => {
  const got = held(later({ kind: 'product', action: 'add', name: NEW,
    status: 'live' }));
  assert.ok(got.suite.includes(NEW));
  assert.ok(got.site.some((p) => p.name === NEW));
});

test('a product taken out after signing leaves every reader', () => {
  const name = 'MubinFlow - Projects';
  const got = held(later({ kind: 'product', action: 'remove', name }));
  assert.ok(!got.suite.includes(name));
  assert.ok(!got.site.some((p) => p.name === name));
  assert.equal(got.site.length, held(order).site.length - 1);
});

test('an action changed after signing is the one the site carries', () => {
  const got = held(later({ kind: 'service', action: 'change',
    name: 'Actions: MubinFlow - Marketing',
    to: 'Book a call, through the site form' }));
  const p = got.site.find((x) => x.short === 'Marketing');
  assert.deepEqual([p.label, p.kind], ['Book a call', 'contact']);
});
