// The sector bar (LEDGER 5af, 5ag): a website order cannot pass without
// its sector row, the concept's scene lines or the comparison. One
// planted fault for each.
import './lib/gate-testkit.mjs';
import { barLines } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { barFor, rowFor, useBarRoot } from './lib/sector-bar.mjs';
import { sectorBarFaults } from './lib/sector-bar-concept.mjs';
import { CONCEPT_GATES } from './lib/gate-rules-concept.mjs';
import { barCompareProblems, barDue } from './lib/sector-bar-compare.mjs';
import { stateOf, SEQUENCE } from './lib/website-state.mjs';
import { CARD_SEQUENCE } from './lib/card-path.mjs';

const ORDER = { orderId: 'o-1', sector: 'software' };
const concept = (order, change = (c) => c) => ({ landingConcepts: [change({
  id: 'c-1', status: 'approved', ...barLines(order) })] });
const faults = (order, body) => sectorBarFaults(order, body).join(' | ');

test('each order sector finds its row, a new one the nearest, recorded',
  () => {
    assert.deepEqual(rowFor({ sector: 'software' }),
      { id: 'tech-ai-saas', how: 'exact', from: 'software' });
    assert.equal(rowFor({ sector: 'beauty-salons' }).how, 'nearest');
    assert.equal(rowFor({ sector: 'pet-care',
      sectorWords: 'wellness for animals' }).id,
    'healthcare-biotech-wellness');
    assert.equal(rowFor({ sector: 'pet-care',
      sectorWords: 'wellness for animals' }).how, 'nearest');
    const study = JSON.parse(fs.readFileSync(
      'org/rule-data/study-sectors.json'));
    for (const sector of study.sectors) {
      assert.ok(rowFor({ sector }), `${sector} has a row`);
    }
  });

test('a full concept with its scenes and depth passes', () => {
  assert.equal(faults(ORDER, concept(ORDER)), '');
});

test('planted: no sector row', () => {
  const none = { orderId: 'o-1' };
  assert.equal(rowFor(none), null);
  assert.match(barFor(none).why, /no sector row/);
});

test('a row gives its reference recordings and no page text', () => {
  const undo = useBarRoot(path.resolve('.'));
  try {
    const bar = barFor(ORDER);
    assert.deepEqual(Object.keys(bar).sort(), ['ok', 'row', 'studies',
      'why']);
    assert.ok(bar.studies.length >= 3);
    for (const s of bar.studies) assert.deepEqual(Object.keys(s), ['store']);
  } finally { undo(); }
});

test('planted: a concept without scene lines', () => {
  const cases = [
    [(c) => ({ ...c, scenes: [] }), /no `scenes`/],
    [(c) => ({ ...c, scenes: [{ ...c.scenes[0], camera: '' }] }),
      /scene 1 does not say its camera/],
    [(c) => ({ ...c, scenes: [{ ...c.scenes[0], visitor: undefined }] }),
      /visitor/]];
  for (const [change, why] of cases) {
    assert.match(faults(ORDER, concept(ORDER, change)), why);
  }
});

test('planted: a concept that records no depth, or a flat one (5bb)', () => {
  for (const depth of [undefined, '', 'flat', '2d-motion']) {
    assert.match(faults(ORDER, concept(ORDER, (c) => ({ ...c, depth }))),
      /`depth` must be one of live-3d, film or pre-made-3d/);
  }
  for (const depth of ['live-3d', 'film', 'pre-made-3d']) {
    assert.equal(faults(ORDER, concept(ORDER, (c) => ({ ...c, depth }))), '');
  }
});

test('the concept step runs the gate', () => {
  const gate = CONCEPT_GATES.find((g) => g.id === 'sector-bar');
  assert.equal(gate.ledger, '5af');
  assert.ok(gate.run({ order: {}, body: concept(ORDER, (c) => ({ ...c,
    depth: 'flat' })) }).length > 0);
});

test('the comparison stands between the build match and approval', () => {
  for (const seq of [SEQUENCE, CARD_SEQUENCE]) {
    assert.equal(seq.indexOf('bar-compare'), seq.indexOf('build-match') + 1);
    assert.ok(seq.indexOf('bar-compare') < seq.indexOf('approve'));
  }
});

const BUILT = { ...ORDER, signed: ['website-build'],
  records: [{ artifact: 'website-build', buildDir: 'build', version: 1 }] };

test('planted: no comparison, or a weaker one, never reaches approve',
  () => {
    assert.ok(barDue(BUILT));
    const why = barCompareProblems(BUILT, 1, 'o/order.json').join(' | ');
    assert.match(why, /was not compared/);
    assert.equal(stateOf(BUILT, 'o/order.json').step !== 'approve', true);
  });
