// Every product has its Arabic word in org/product-names.json, taken from
// our own site's content, so the Arabic-name rule misses none.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { latinNames } from './lib/social-order-terms.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8');
const cfg = JSON.parse(read('org/product-names.json'));

test('as many Arabic names as products, each named once', () => {
  assert.deepEqual([...Object.values(cfg.arabicNames)].sort(),
    [...cfg.products].sort());
  assert.deepEqual(Object.keys(cfg.arabicNames), cfg.arabicForms);
});

test('F&B is the site\'s own Arabic word and is put into Latin', () => {
  const ar = Object.entries(cfg.arabicNames)
    .find(([, en]) => en === 'F&B')[0];
  assert.ok(read('site-v2/src/content/source.js').includes(`"${ar}"`));
  assert.equal(latinNames(`MubinFlow - ${ar}`), 'MubinFlow - F&B');
});

test('Legal is the site\'s published word, marked for the Arabic gate', () => {
  assert.equal(cfg.arabicNames['القانون'], 'Legal');
  assert.ok(read('site-v2/src/content/source.js').includes('"القانون"'));
  assert.deepEqual(cfg.forArabicGate, ['القانون']);
});
