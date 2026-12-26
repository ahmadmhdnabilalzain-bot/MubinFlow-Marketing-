// What the writer of our own order is given: facts with their sources,
// and no instruction that belongs to the website.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openMadeSocial } from './lib/made-social.mjs';
import { memoryRecords } from '../packages/worker-service/src/records.ts';

const records = memoryRecords();
const made = await openMadeSocial(records, ['en']);
const got = { brief: (await records.get('social-facts', made.key)).brief,
  brand: await records.get('social-brand', made.key) };

test('audience, pain, offer and proof each carry their source', () => {
  const f = got.brief.facts;
  for (const k of ['audience', 'pain', 'offers', 'proof']) {
    assert.ok(f[k].length, k);
    assert.ok(f[k].every((x) => x.say && x.source), k);
  }
  assert.match(got.brief.offer, /keeps the stock of a UAE shop/);
  assert.ok(f.proof.some((x) => /real screen/.test(x.say)));
});

test('no amendment number reaches a social prompt', () => {
  assert.doesNotMatch(JSON.stringify(got.brief), /Amendment/);
});

test('the design brand holds the wordmark and labelled screens', () => {
  assert.match(got.brand.wordmark.onDark, /<svg/);
  assert.ok(got.brand.screens.length > 0);
  // an Arabic label goes with an Arabic twin, never without one
  assert.ok(got.brand.screens.every((s) => s.label.en
    && Boolean(s.label.ar) === Boolean(s.fileAr)));
});
