// LEDGER 4sv, 4sw: planted faults for every rule of the product-name
// check, and the real repository passes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  arabicNameFaults, listOf, logoFaults, marketingFaults, nameFaults,
  selfServeFaults,
} from './lib/product-names.mjs';
import { scan } from './check-product-names.mjs';

const cfg = JSON.parse(fs.readFileSync(new URL('../org/product-names.json',
  import.meta.url), 'utf8'));
const list = listOf(cfg);
const rules = (t) => nameFaults(t, list).map((f) => f.rule);

test('every listed name in its exact form is clean', () => {
  for (const n of list.names) assert.deepEqual(rules(`Try ${n} now.`), []);
});

test('planted: "MubinFlow for X"', () => {
  assert.deepEqual(rules('MubinFlow for Insurance Brokers'), ['for-form']);
});

test('planted: no dash', () => {
  assert.deepEqual(rules('The MubinFlow Marketing page'), ['no-dash']);
});

test('planted: wrong case of a listed product', () => {
  assert.deepEqual(rules('MubinFlow - marketing'), ['wrong-case']);
  assert.deepEqual(rules('MubinFlow - F&b'), ['wrong-case']);
});

test('planted: a product name missing from the list', () => {
  assert.deepEqual(rules('MubinFlow - Hospitality'), ['unlisted-product']);
});

test('planted: wrong dash or spacing', () => {
  assert.deepEqual(rules('MubinFlow – Marketing'), ['wrong-dash']);
  assert.deepEqual(rules('MubinFlow- Legal'), ['spacing']);
});

test('planted: a product name translated into Arabic', () => {
  assert.deepEqual(rules('MubinFlow - التسويق'), ['arabic-name']);
  assert.deepEqual(rules('في MubinFlow وسطاء التأمين'), ['arabic-name']);
});

test('the repository name is not a name form', () => {
  assert.deepEqual(rules('github.com/x/MubinFlow-Marketing-'), []);
});

test('planted: a sign-up, price or start on a non-Marketing product', () => {
  const f = (t) => selfServeFaults(t, list).length;
  assert.equal(f('Sign up for MubinFlow - Legal today'), 1);
  assert.equal(f('MubinFlow - Factories from AED 99'), 1);
  assert.equal(f('Start free with MubinFlow - F&B'), 1);
  assert.equal(f('Start free with MubinFlow - Marketing'), 0);
  assert.equal(f('Book a demo of MubinFlow - Legal'), 0);
});

test('planted: a per-product logo or icon file', () => {
  const bad = logoFaults(['site/legal-logo.svg', 'a/icons/insurance-icon.png',
    'a/logo.svg', 'a/marketing-setup.webp'], list).map((x) => x.hit);
  assert.deepEqual(bad, ['site/legal-logo.svg', 'a/icons/insurance-icon.png']);
});

test('a planted file in a scanned folder fails the scan', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pn-'));
  fs.mkdirSync(path.join(root, 'apps/web/src/messages'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apps/web/src/messages/en.json'),
    '{"a":"MubinFlow for Legal"}');
  const r = scan(root, { ...cfg, scan: ['apps/web/src/messages/*.json'],
    assetDirs: [], pending: [] });
  assert.equal(r.hits.length, 1);
});

test('the repository itself has no product-name fault', () => {
  assert.deepEqual(scan().hits, []);
});

test('planted: Marketing not live, next, or its Start to Contact (4sx)', () => {
  const f = (t) => marketingFaults(t, list).map((x) => x.rule);
  assert.deepEqual(f('Next: MubinFlow - Marketing.'), ['marketing-not-live']);
  assert.deepEqual(f('MubinFlow - Marketing is not live yet'),
    ['marketing-not-live']);
  assert.deepEqual(f('Start on MubinFlow - Marketing opens Contact'),
    ['marketing-start-contact']);
  assert.deepEqual(f('Live: MubinFlow - Insurance Brokers, MubinFlow - '
    + 'Marketing. Coming soon: MubinFlow - Legal.'), []);
  assert.deepEqual(f('Start MubinFlow - Marketing in the client app'), []);
});

test('planted: a product named in Arabic in a sentence about it', () => {
  const f = (t) => arabicNameFaults(t, list).length;
  assert.equal(f('زر ابدأ في التسويق يفتح التواصل'), 1);
  assert.equal(f('ابدأ مع MubinFlow - Marketing'), 0);
  assert.equal(f('الصفحات: الرئيسية، وسطاء التأمين، من نحن'), 0);
});
