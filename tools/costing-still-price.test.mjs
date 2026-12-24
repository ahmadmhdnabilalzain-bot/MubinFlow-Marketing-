// The 2K still's price is written once, in org/packages.json. Every sum
// in the costing pages is that price times its count.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const price = JSON.parse(read('org/packages.json'))
  .costBasis.picture.usd;
const usd = (n) => (Math.round(n * price * 1000 + 1e-6) / 1000);
const two = (n) => (Math.round(n * price * 100 + 1e-6) / 100).toFixed(2);
const DIR = 'skills/costing-analyst/frameworks';
const flat = (f) => read(`${DIR}/${f}`).replace(/\s*\n\s*/g, ' ');

test('no costing sum uses the list price of another maker', () => {
  for (const f of ['two-part-costing.md', 'service-costs.md',
    'service-costs-2.md']) {
    assert.doesNotMatch(flat(f), /0\.113/, f);
  }
});

test('the piece sums are the price times the stills', () => {
  const t = flat('two-part-costing.md');
  for (const [n, make] of [[4, 'generations'], [30, 'pictures'],
    [27, 'keyframe pictures']]) {
    const want = `${n} ${make} x ${price}`;
    assert.ok(t.includes(want), want);
  }
  assert.ok(t.includes(`= ${usd(20)}.`), 'carousel');
  assert.ok(t.includes(`| Carousel | ${two(20)} |`), 'carousel row');
});

test('the service sums are the price times the stills', () => {
  const one = flat('service-costs.md');
  for (const n of [32, 100, 120, 64, 72, 80, 40, 4]) {
    assert.ok(one.includes(`USD ${two(n)}`), `${n} stills`);
  }
  assert.ok(flat('service-costs-2.md').includes(`USD ${two(160)}`));
  assert.ok(flat('service-costs-2.md').includes(`USD ${two(20)}`));
});
