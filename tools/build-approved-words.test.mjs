// The approved words are held by code: a page that says other words is a
// hard difference, though both seats call it taste. USD 0.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { put, read, run, seat, TIGHTER, world }
  from './lib/build-match-testkit.mjs';
import { missingWords } from './lib/build-words.mjs';

/** A world whose preview `c-1` was approved with `headline`. */
function approved(headline, shows) {
  const w = world();
  const dir = path.dirname(w.file);
  const doc = put(path.join(dir, 'preview.json'), JSON.stringify({ body: {
    previews: [{ concept: 'c-1', headline }] } }));
  const order = read(w.file);
  order.records.push({ artifact: 'concept-preview', files: [doc] });
  fs.writeFileSync(w.file, JSON.stringify(order));
  put(path.join(dir, 'build', 'index.html'), `<body><h1>${shows}</h1></body>`);
  return w;
}
const lost = (headline, shows) => {
  const w = approved(headline, shows);
  return missingWords({ ...read(w.file), buildMatch: [{ concept: 'c-1' }] },
    w.file);
};

for (const [name, headline, shows] of [
  ['case and spaces', 'Fresh bread at 7', 'FRESH\n  <em>bread</em> at 7'],
  ['an entity', 'Salt & smoke', 'Salt &amp; smoke'],
  ['Arabic', 'خبز طازج كل صباح', '<span>خبز طازج</span>  كل صباح']]) {
  test(`the approved words are on the page: ${name}`, () => {
    assert.equal(lost(headline, shows), undefined);
  });
}

for (const [name, headline, shows] of [
  ['other words', 'Fresh bread at 7', 'Warm bread at 7'],
  ['another number', 'Open from 7', 'Open from 9'],
  ['another price', 'Lunch for AED 35', 'Lunch for AED 3.5'],
  ['other Arabic', 'خبز طازج كل صباح', 'خبز طازج كل مساء']]) {
  test(`the page says ${name}: they are missing`, () => {
    assert.equal(lost(headline, shows), headline);
  });
}

test('both seats call other words taste: "stands" lifts nothing, one row',
  async () => {
    const w = approved('Fresh bread at 7', 'Warm bread at 7');
    const ask = seat(['differs'], [], true, TIGHTER);
    const still = { maker: async () => ({ ok: false, code: 'failed',
      message: 'refused' }), flow: {} };
    assert.notEqual((await run(w, { ask }, still)).ok, true);
    await run(w, { ask }, still);
    const held = (read(w.file).approvals ?? [])
      .filter((r) => r.kind === 'held');
    assert.equal(held.length, 1, JSON.stringify(held));
  });
