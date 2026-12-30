// LEDGER 4pu: a brand is not translated. Every document made for an
// order whose Arabic name is its Latin brand is refused when it holds
// the brand in Arabic letters; the Arabic gate's own run and verify
// carry the same rule.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { brandKeptFaults, keptBrandOf } from './lib/brand-kept-text.mjs';
import { producedFaults } from './lib/make-facts.mjs';
import { PLATFORM_BRAND, keptProblems } from './arabic-gate.mjs';
import { register } from 'tsx/esm/api';

register();

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const kept = { names: { en: 'MubinFlow', ar: 'MubinFlow', arKept: true } };
const m = { marketingUploadFaults: () => [] };

test('4pu: a transliteration in a made document is refused', () => {
  for (const ar of ['افتح مبين فلو الآن', 'منصة مبين فلو للتسويق',
    'Arabic first / مبينفلو تتكلم العربية']) {
    const bad = producedFaults(m, kept, { message: ar });
    assert.equal(bad.length, 1, ar);
    assert.match(bad[0], /transliteration/);
  }
});

test('4pu: the brand in Latin letters passes, in any line', () => {
  assert.deepEqual(producedFaults(m, kept, { a: 'MubinFlow speaks Arabic',
    b: 'منصة MubinFlow - Marketing للتسويق' }), []);
});

test('4pu: the rule binds only an order that keeps its brand', () => {
  const own = { names: { en: 'Rasid', ar: 'راصد' } };
  assert.equal(keptBrandOf(own), null);
  assert.deepEqual(brandKeptFaults(own, 'تطبيق راصد'), []);
  assert.deepEqual(brandKeptFaults({ names: { en: 'MubinFlow',
    ar: 'مبين فلو' } }, 'مبين فلو'), []);
});

test('4pu: the Arabic gate (verify) refuses a served transliteration',
  async () => {
    const gate = await import('../packages/arabic-gate/src/index.ts');
    assert.equal(PLATFORM_BRAND, 'MubinFlow');
    assert.deepEqual(await keptProblems(gate, [{ id: 'a',
      ar: 'افتح MubinFlow' }]), []);
    const bad = await keptProblems(gate, [{ id: 'a', ar: 'افتح مبين فلو' }]);
    assert.equal(bad.length, 1);
    assert.match(bad[0], /transliteration/);
  });

test('4pu: the real mubinflow.ae Arabic copy keeps MubinFlow Latin', () => {
  const dir = path.join(ROOT, LIVE);
  const order = JSON.parse(fs.readFileSync(path.join(dir, 'order.json'),
    'utf8'));
  const doc = JSON.parse(fs.readFileSync(path.join(dir,
    'docs/website-concept.json'), 'utf8'));
  assert.equal(order.names.arKept, true);
  assert.deepEqual(brandKeptFaults(order, doc.body), []);
  const planted = { ...doc.body, planted: 'مبين فلو' };
  assert.equal(brandKeptFaults(order, planted).length, 1);
});
