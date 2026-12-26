// The rules a round of cards broke and no code stopped, each failing when
// broken (LEDGER 4rf, 4uc, 4qg, 5af, 5ag, 5bb, 4zg, 4yg). Stand-ins only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { cardFiles, cardPickProblems, recordDraft, shownCheck }
  from './lib/card-pick.mjs';
import { screenIdsOf, unmetScreens } from './lib/card-preview.mjs';
import { arabicFaults, buildFaults, headlineTwin, moduleFaults,
  reachFaults } from './lib/card-text-rules.mjs';
import { PASS, rankCards, samePairs } from './lib/concept-select.mjs';
import { MODELS, otherOrder, tempDir } from './lib/cards-test-kit.mjs';
import { madeOwnSite } from './lib/made-order.mjs';

test('a promised real screen is sent, or the card is refused', () => {
  const said = { firstScreen:
    'A tablet with the real day of bookings screen.' };
  assert.deepEqual(screenIdsOf(said, madeOwnSite()),
    ['bookings-day']);
  const none = { firstScreen: 'The real payroll screen on a tablet.' };
  assert.deepEqual(unmetScreens(none, madeOwnSite()), ['payroll']);
});

test('screens are known from the order\'s own records only', () => {
  const client = { client: 'Bakery', brand: { logo: { file: 'logo.svg' } },
    screenAssets: [{ id: 'product-shot', product: 'Cake', file: 'p.jpg' }] };
  const said = { firstScreen: 'The stock home beside the product shot.' };
  assert.deepEqual(screenIdsOf(said, client), ['product-shot']);
  assert.deepEqual(screenIdsOf(said, {}), []);
});

test('a picture that failed its check is not shown; a draft is a '
  + 'recorded act, never a pass', () => {
  const dir = tempDir('card-rules-');
  const png = path.join(dir, 'preview.png');
  fs.writeFileSync(png, 'x');
  const check = (outcome, reasons) => fs.writeFileSync(path.join(dir,
    'check.json'), JSON.stringify({ outcome, reasons }));
  check('held', ['Monay is misspelt']);
  assert.match(shownCheck(png).why, /did not pass.*Monay/);
  const row = recordDraft(png, 'lead', '2026-12-24T00:00:00Z');
  assert.deepEqual(row.reasons, ['Monay is misspelt']);
  assert.equal(shownCheck(png).outcome, 'draft');
  fs.writeFileSync(png, 'another picture');
  assert.ok(shownCheck(png).why, 'a draft covers one picture only');
  check('passed', []);
  assert.deepEqual(shownCheck(png), { outcome: 'passed' });
});

test('the same or nearly the same headline is refused', () => {
  const h = 'Complete business systems built for the work you do.';
  assert.match(headlineTwin(h, h), /says what/);
  assert.match(headlineTwin(h, 'Complete business systems for the work you '
    + 'do'), /says what/);
  assert.equal(headlineTwin(h, 'What work do you run?'), '');
});

/** A ranking of two cards, each at `score`, `same` or not. */
async function judged(score, same) {
  const s = { reads: score, hero: score, whole: score, differs: score,
    builds: score };
  return rankCards(otherOrder(), [{ id: 'a' }, { id: 'b' }], '', {
    job: 'INT-t', models: MODELS, jobsRoot: os.tmpdir(),
    ask: async () => ({ text: JSON.stringify({ scores: { A: s, B: s },
      pairs: [{ a: 'A', b: 'B', same, why: 'screen beside drawing' }] }) }) });
}

test('one pass mark, 90 of 100: below it no card is shown', async () => {
  assert.equal(PASS, 90);
  const low = await judged(4, false);
  assert.equal(low.kept.length, 0);
  assert.match(low.below[0].faults[0], /80 of 100, below 90/);
  assert.equal((await judged(5, false)).kept.length, 2);
});

test('the judge answers every pair; of a same pair one card goes',
  async () => {
    assert.throws(() => samePairs('{"pairs":[]}', 2), /every pair/);
    const r = await judged(5, true);
    assert.equal(r.kept.length, 1);
    assert.match(r.below[0].faults[0], /same arrangement/);
  });

test('a card says how it reaches its references, from the pool', () => {
  const study = 'Business and audience: buyers of electric trucks and SUVs';
  assert.deepEqual(reachFaults({ reaches: 'x', studyLines: study }, 'c'),
    []);
  assert.match(reachFaults({ reaches: 'x', studyLines: 'A line of no study '
    + 'in the pool' }, 'c').join(), /not in the pool/);
  assert.equal(reachFaults({}, 'c').length, 2);
});

test('the phone and the build are said, and Arabic when the site has it',
  () => {
    assert.equal(buildFaults({ carries: 'video' }, 'c').length, 2);
    assert.deepEqual(buildFaults({ phone: 'x', carries: 'film' }, 'c'), []);
    assert.equal(arabicFaults({}, 'c', madeOwnSite()).length, 2);
    assert.deepEqual(arabicFaults({}, 'c', otherOrder()), []);
  });

test('a complete system is never worded as modules', () => {
  assert.match(moduleFaults('Software sells separate modules', 'c').join(),
    /4zg/);
  assert.deepEqual(moduleFaults('One complete system', 'c'), []);
});
