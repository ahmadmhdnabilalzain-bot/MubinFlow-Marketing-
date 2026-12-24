// Pages of the copy can be written in turn, behind the same signed concept.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pageProblems, writeInTurn } from './lib/copy-pages-command.mjs';
import { productFaults, productTask } from './lib/site-product-page.mjs';

const facts = { pages: ['Home', 'A'], live: ['P - A'],
  products: [{ name: 'P - A', short: 'A' }] };

test('no page is written before the concept is signed', () => {
  assert.match(pageProblems({ signed: [] }, facts, ['A']).join(),
    /not signed off/);
});

test('each page is filed as it is written, in the order named', async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pages-')),
    'pages.json');
  const seen = [];
  await assert.rejects(writeInTurn(['b', 'a'], async (name) => {
    if (name === 'a') throw new Error('stop');
    seen.push(name);
    return { name };
  }, file), /stop/);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')).pages,
    [{ name: 'b' }]);
});

test('a product page is asked for the whole story, others are not', () => {
  assert.match(productTask(facts, 'A'), /the work it replaces/);
  assert.doesNotMatch(productTask(facts, 'Home'), /the work it replaces/);
});

test('a part that is only an example page is not written about', () => {
  const f = { ...facts, unbuilt: { 'P - A': ['claim', 'handover'] } };
  assert.match(productTask(f, 'A'), /never name or describe: claim, hand/);
  assert.match(productFaults(f, 'A', 'Claims are tracked.')[0].fault,
    /"claim", which is not built/);
  assert.deepEqual(productFaults(f, 'A', 'Drawings are signed.'), []);
});
