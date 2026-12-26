// A client's names are written as the client writes them, from that
// order's records, and nothing of ours is put in their place.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { arabicDraftProblems, briefArabic } from './lib/brief-arabic.mjs';
import { gateSettings } from './lib/build-seo-gate.mjs';
import { namesOf } from './lib/client-names.mjs';
import { clientTextFaults } from './lib/owner-terms-gate.mjs';
import { materialProblems, scopeOf } from './lib/order-materials.mjs';
import { editRules } from './lib/site-return-edits.mjs';

const OURS = /mubin|QuotesDone|insurance.brokers/i;
const CLINIC = { names: { en: 'Noor DENTAL' },
  briefItems: ['SmileCheck', 'Night Desk'] };
const SHOP = { names: { en: 'rimal & Co' }, briefItems: ['F&B Box'] };
const clean = (v) => assert.doesNotMatch(JSON.stringify(v), OURS);

test('each order gives its own names, letter for letter', () => {
  assert.deepEqual(namesOf(CLINIC), ['Noor DENTAL', 'SmileCheck',
    'Night Desk']);
  assert.deepEqual(namesOf(SHOP), ['rimal & Co', 'F&B Box']);
});

test('the Arabic brief is told the client names, held to them',
  async () => {
  for (const order of [CLINIC, SHOP]) {
    const names = namesOf(order);
    const lines = [`The work is for ${names[0]} and ${names[1]}.`];
    const asked = [];
    const got = await briefArabic(order, lines, 1, { ask: async (a) => {
      asked.push(a.system);
      return { text: JSON.stringify(['العمل لهذه الشركة.']) };
    } });
    for (const n of names) assert.ok(asked[0].includes(n), n);
    assert.ok(got.problems.join().includes(`changes the name ${names[0]}`));
    clean([asked, got]);
    assert.deepEqual(arabicDraftProblems(lines, [`العمل لشركة ${names[0]} `
      + `و${names[1]}.`], undefined, names), []);
  }
});

test('returned-site edits keep the brand as the client writes it', () => {
  for (const order of [CLINIC, SHOP]) {
    const rules = editRules(order.names.en);
    assert.ok(rules.includes(`("${order.names.en}")`));
    clean(rules);
  }
  clean(editRules(undefined));
});

test('a client piece is never held to our brand term; ours is', () => {
  const text = 'Visit mubinflow today';
  assert.deepEqual(clientTextFaults(text, 'post-copy'), []);
  assert.deepEqual(clientTextFaults(`<p>${text}</p>`, 'page-text'), []);
  assert.deepEqual(clientTextFaults(text, 'page-text', [], true)
    .map((f) => f.id), ['4sv']);
});

const source = (scope) => ({ id: 'm', ledger: '4tf', path: 'a.md', scope,
  repo: 'https://github.com/acme/app', commit: 'abcdef1',
  sha256: 'a'.repeat(64) });

test('a product source is scoped to a product filed on the order', () => {
  assert.equal(scopeOf('F&B Box'), 'fnb-box');
  for (const order of [CLINIC, SHOP]) {
    const products = namesOf(order).slice(1);
    const own = scopeOf(products[0]);
    assert.deepEqual(materialProblems(source(own), products), []);
    const why = materialProblems(source('payroll'), products);
    assert.match(why.join(), /no product filed on the order/);
    clean(why);
  }
  assert.match(materialProblems(source('x')).join(), /filed: none/);
});

test('the page gates know the order\'s own names', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gate-')),
    'order.json');
  for (const order of [CLINIC, SHOP]) {
    fs.writeFileSync(file, JSON.stringify(order));
    const got = gateSettings({ seoGeo: { brand: ['Given'] } }, file);
    assert.deepEqual(got.brand, ['Given', ...namesOf(order)]);
    assert.ok(got.products.length > 0);
    assert.ok(!got.products.includes(order.names.en));
    clean(got);
  }
});
