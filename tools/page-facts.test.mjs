// A facts change rewrites only the page it touches, and a product's own
// true facts and banned words reach its page alone.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { writeInTurn } from './lib/copy-pages-command.mjs';
import {
  pageFacts, productFaults, productTask,
} from './lib/site-product-page.mjs';
import { seatJson } from './lib/site-seat.mjs';

const own = { say: [{ fact: 'Nothing is posted unapproved.',
  file: 'en.json:1' }], never: ['cost'] };
const f = { pages: ['A', 'B'], live: ['P - A', 'P - B'], sector: 'x',
  products: [{ name: 'P - A', short: 'A' }, { name: 'P - B', short: 'B' }],
  productFacts: { 'P - A': own }, unbuilt: { 'P - B': ['claim'] } };

test('a page is given its own product\'s facts and no other\'s', () => {
  const a = pageFacts(f, 'A');
  assert.deepEqual(a.productFacts, { 'P - A': own });
  assert.equal(a.unbuilt, undefined);
  const changed = { ...f, unbuilt: { 'P - B': ['claim', 'chat'] } };
  assert.deepEqual(pageFacts(changed, 'A'), a);
});

test('the writer is told the true facts and the banned words', () => {
  assert.match(productTask(f, 'A'), /Nothing is posted unapproved/);
  assert.match(productTask(f, 'A'), /Never write: cost/);
  assert.match(productFaults(f, 'A', 'You see its cost.')[0].fault,
    /writes "cost"/);
  assert.deepEqual(productFaults(f, 'B', 'You see its cost.'), []);
});

test('an answer kept under the whole facts is found again', async () => {
  const cacheDir = tempDir('page-facts-');
  let asked = 0;
  const ctx = { cacheDir, seat: async () => { asked += 1;
    return '{"heading":"H"}'; } };
  const spec = { step: 's', system: 'r', task: 't', role: 'copywriter' };
  await seatJson(ctx, { ...spec, facts: f });
  const got = await seatJson(ctx, { ...spec, facts: pageFacts(f, 'B'),
    was: f });
  assert.equal(got.heading, 'H');
  await seatJson(ctx, { ...spec, facts: pageFacts(f, 'B') });
  assert.equal(asked, 1);
});

test('writing one page keeps the other filed pages', async () => {
  const file = path.join(tempDir('page-keep-'), 'pages.json');
  fs.writeFileSync(file, JSON.stringify({ pages: [{ name: 'A', n: 1 },
    { name: 'B', n: 1 }] }));
  await writeInTurn(['B'], async (name) => ({ name, n: 2 }), file);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')).pages,
    [{ name: 'A', n: 1 }, { name: 'B', n: 2 }]);
});

test('the task stays one line, as the gateway takes it', () => {
  assert.doesNotMatch(productTask(f, 'A'), /[\n\r]/);
});

test('where approving is the product\'s own work, only the same sentence'
  + ' twice is a repeat', () => {
  const work = { ...f, productFacts: { 'P - A': { say: [{ file: 'x',
    fact: 'You approve each post before it goes out.' }] } } };
  const said = (name, text) => productFaults(work, name, text)
    .map((x) => x.fault).filter((x) => /approval line/.test(x));
  const two = 'You approve a post with one touch. We keep what you '
    + 'approved on record.';
  assert.deepEqual(said('A', two), []);
  assert.equal(said('B', two).length, 1, 'no such work: once only');
  assert.equal(said('A', 'You approve each post. You approve each post.')
    .length, 1);
  assert.doesNotMatch(productTask(work, 'A'), /approval line once only/);
});
