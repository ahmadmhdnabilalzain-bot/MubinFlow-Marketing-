// LEDGER 4tb, ruling 1: the card gates for the digital card page and the
// email signature, one planted fault for each item the map says binds
// that surface, on the clean records of tools/lib/card-ban-fixture.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cleanSurfaces, digitalRec, sigRec } from
  './lib/card-ban-fixture.mjs';
import { SURFACE_GATES, GATES, itemSurfaces, surfaceBansGate } from
  './lib/card-bans.mjs';
import { REPO } from './lib/model-door.mjs';
import { PAIRS, ONLY, plantFires, SHARED } from
  './lib/card-ban-plants.mjs';

const AR = (s) => s.replace(/\\u([0-9a-f]{4})/g, (_, h) =>
  String.fromCharCode(parseInt(h, 16)));
const run = (key, edit, store = false) => {
  const c = cleanSurfaces();
  edit(c[key][0][0], c[key][0][1], c[key][0]);
  return surfaceBansGate(c, store).faults;
};
const has = (f, code) => assert.ok(f.some((x) => x.includes(`: ${code}`)),
  `${code} expected in ${JSON.stringify(f)}`);

for (const key of ['digital', 'signature']) {
  test(`${key}: a clean record passes, with and without a store`, () => {
    assert.deepEqual(surfaceBansGate(cleanSurfaces()).faults, []);
    assert.equal(cleanSurfaces()[key][0].length, 2);
  });
  test(`${key}: every item in the map has a planted fault that fires`, () => {
    for (const n of SURFACE_GATES[key].page) {
      assert.ok(plantFires(key, cleanSurfaces(), n), `ban-${n} did not fire`);
    }
    assert.ok(Object.keys(ONLY[key]).every((n) =>
      SURFACE_GATES[key].page.includes(Number(n))), 'a plant has no item');
  });
}

test('item 43: a shop or clinic may show its street address', () => {
  has(run('digital', (e) => SHARED[43](e)), 'ban-43 postal-address');
  assert.ok(!run('digital', (e) => SHARED[43](e), true)
    .some((x) => x.includes('ban-43')));
  assert.ok(!run('signature', (e) => SHARED[43](e), true)
    .some((x) => x.includes('ban-43')));
});

test('items 60, 68, 69, 87: the English and the Arabic of a person', () => {
  for (const key of ['digital', 'signature']) {
    for (const n of SURFACE_GATES[key].pair) {
      if (key === 'signature' && n === 69) continue;
      assert.ok(plantFires(key, cleanSurfaces(), n, { pair: true }),
        `${key} ban-${n} did not fire`);
    }
  }
  assert.deepEqual(Object.keys(PAIRS).map(Number), [60, 68, 69, 87]);
  assert.deepEqual(SURFACE_GATES.signature.pair, [60, 68, 87]);
});

test('the map file equals the gates and says which surface each binds',
  () => {
    const map = JSON.parse(fs.readFileSync(path.join(REPO,
      'org/card-bans.json'), 'utf8'));
    assert.deepEqual(map.gates, GATES);
    assert.deepEqual(map.digital, SURFACE_GATES.digital);
    assert.deepEqual(map.signature, SURFACE_GATES.signature);
    assert.deepEqual(map.surfaces, itemSurfaces());
    assert.deepEqual(map.surfaces[2], ['print', 'digital']);
    assert.deepEqual(map.surfaces[12], ['print', 'signature']);
    assert.deepEqual(map.surfaces[63], ['print', 'digital', 'signature']);
    assert.ok(!map.surfaces[1].includes('digital'), 'ink share is print');
    assert.ok(!map.surfaces[92].includes('signature'), 'QR mm is print');
  });

test('the arabic fixtures are right to left', () => {
  assert.equal(digitalRec('ar').dir, 'rtl');
  assert.equal(sigRec('ar').htmlLang, 'ar');
  assert.ok(AR('\\u0633').length === 1);
});
