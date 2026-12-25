// A second review answers the first one's named faults, one by one; the
// score follows from that list, never from a fresh taste.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  baselineOf, namedFaults, secondTask, verdictsOf,
} from './lib/copy-faults.mjs';
import { reviewPages } from './lib/copy-review.mjs';

const prose = 'What holds.\n\n1. **Opening.** It is a list.\n'
  + '   - Write a verb.\n2. The table is thin.\n\nAcross: fine.';
const pages = [{ name: 'A', en: { english: 'We are the best in town.' } }];
const base = { A: { points: 8, faults: ['Opening is a list', 'Thin'] } };

test('the faults of a review are its numbered items', () => {
  const got = namedFaults(prose);
  assert.equal(got.length, 2);
  assert.match(got[0], /Opening.*Write a verb/);
  assert.deepEqual(baselineOf({ A: { score: 84, reasons: prose } }).A
    .points, 8);
});

test('the second review is given the faults and the decisions', () => {
  const task = secondTask(pages, base, {}, ['No language is named.']);
  assert.match(task, /1\. Opening is a list\n2\. Thin/);
  assert.match(task, /No language is named/);
});

test('the score follows the list: mended gives back its points', () => {
  const r = verdictsOf('## A\n1: mended\n2: not, still thin', pages, base);
  assert.equal(r[0].score, 92);
  assert.deepEqual(r[0].open, ['Thin']);
});

test('every named fault must be answered', () => {
  assert.throws(() => verdictsOf('## A\n1: mended', pages, base), /2/);
});

test('a new fault counts only when it quotes the page and names what it'
  + ' breaks', () => {
  const said = '## A\n1: mended\n2: mended\n'
    + 'NEW: "best in town" | rule: no unproven claim\n'
    + 'NEW: "words not there" | fact: none\n'
    + 'NEW: it could be warmer';
  const [r] = verdictsOf(said, pages, base);
  assert.equal(r.score, 92);
  assert.equal(r.added.length, 1);
});

test('with a baseline, a stand-in review is scored from the list',
  async () => {
    const got = await reviewPages(pages, { sentBack: ['A'] }, {
      baseline: base, ask: async () => '## A\n1: not\n2: mended' });
    assert.deepEqual(got.record.scores, { A: 92 });
    assert.deepEqual(got.baseline.A.faults, ['Opening is a list']);
    assert.equal(got.baseline.A.points, 8);
  });

test('an answer wrapped over lines is read whole', () => {
  const said = '## A\n1: mended\n2: mended\nNEW: "We are the best in\n'
    + '  town."\n  | rule: no unproven claim';
  const [r] = verdictsOf(said, pages, base);
  assert.equal(r.added.length, 1);
  assert.equal(r.score, 92);
});
