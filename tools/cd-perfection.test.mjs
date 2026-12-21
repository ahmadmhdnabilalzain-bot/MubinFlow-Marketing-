// LEDGER 4tq: the creative director's review holds every piece to
// perfection. A piece that is only fine or good (below 90) is returned
// and never counts as passed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { judgeCd } from './lib/cd-judge.mjs';

const ASP = ['hook', 'arc', 'brand', 'copy', 'restraint'];
const brief = { business: 'Majlis Tea House',
  facts: ['Open daily 3pm to midnight in Al Barsha'], results: [] };
const piece = { headline: 'Fresh mint, brass pot, no rush',
  ctas: ['Book a table'], copy: ['Open daily 3pm to midnight'] };
const answer = (n) => JSON.stringify({
  scores: Object.fromEntries(ASP.map((a) => [a, n])),
  critique: Object.fromEntries(ASP.map((a) => [a, { visual: 'a brass pot',
    copy: 'the headline', critique: `${a} is judged` }])),
  template: { yes: false, reason: 'its own layout' },
  notes: { concept: 'one idea', copy: 'cut the kicker', art: 'hold' } });
const verdict = (n) => judgeCd({ kind: 'post', lang: 'en', judge: 'seat',
  files: [], ask: async () => ({ text: answer(n), costUsd: 0.5 }), brief,
  piece });

test('4tq: the rubric pass mark is perfection, 90 or more', () => {
  const r = JSON.parse(fs.readFileSync('org/cd-rubric.json', 'utf8'));
  assert.ok(r.pass >= 90, `pass mark is ${r.pass}`);
});

test('4tq: a good piece (8 of 10, 80) is returned, not passed', async () => {
  const v = await verdict(8);
  assert.equal(Math.round(v.math.total), 80);
  assert.equal(v.pass, false);
});

test('4tq: a piece just under the mark (89) is not passed', async () => {
  const v = await verdict(8.9);
  assert.equal(Math.round(v.math.total), 89);
  assert.equal(v.pass, false);
});

test('4tq: a perfect piece (9 of 10, 90) passes', async () => {
  const v = await verdict(9);
  assert.equal(v.pass, true);
});
