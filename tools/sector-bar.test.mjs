// The sector bar (LEDGER 5af, 5ag): a website order cannot pass without
// its sector row, the concept's scene lines or the comparison. One
// planted fault for each, against short stand-in guides.
import './lib/gate-testkit.mjs';
import { barLines, standInRoot } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { barFor, pointsOf, rowFor, useBarRoot } from './lib/sector-bar.mjs';
import { sectorBarFaults } from './lib/sector-bar-concept.mjs';
import { CONCEPT_GATES } from './lib/gate-rules-concept.mjs';
import { barCompareProblems, barDue } from './lib/sector-bar-compare.mjs';
import { stateOf, SEQUENCE } from './lib/website-state.mjs';
import { CARD_SEQUENCE } from './lib/card-path.mjs';

const ORDER = { orderId: 'o-1', sector: 'software' };
const concept = (order, change = (c) => c) => ({ landingConcepts: [change({
  id: 'c-1', status: 'approved', ...barLines(order) })] });
const faults = (order, body) => sectorBarFaults(order, body).join(' | ');
const withRoot = (change, fn) => {
  const undo = useBarRoot(standInRoot(change));
  try { return fn(); } finally { undo(); }
};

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
    const floor = JSON.parse(fs.readFileSync('org/floor-guidelines.json'));
    for (const s of floor.sectors) {
      assert.ok(rowFor({ sector: s.sector }), `${s.sector} has a row`);
    }
  });

test('a full concept with its row and guides passes', () => {
  assert.equal(faults(ORDER, concept(ORDER)), '');
});

test('planted: no sector row', () => {
  const none = { orderId: 'o-1' };
  assert.equal(rowFor(none), null);
  assert.match(faults(none, concept(ORDER)), /no sector row/);
});

test('planted: the guide or any-site.md is missing or not studied', () => {
  const dir = 'skills/taste/library/sector-bars';
  const cases = [
    [(d, root) => fs.rmSync(path.join(root, dir, 'any-site.md')),
      /any-site\.md is missing/],
    [(d, root) => fs.rmSync(path.join(root, dir, 'tech-ai-saas.md')),
      /guide of tech-ai-saas is missing/],
    [(d) => { d.sectors.find((s) => s.id === 'tech-ai-saas').guide = null; },
      /has no guide/],
    [(d) => { d.sectors.find((s) => s.id === 'tech-ai-saas')
      .references[0].studied = null; }, /not marked as studied/],
    [(d) => { d.anySite = { studied: false }; },
      /any-site\.md is not marked/]];
  for (const [change, why] of cases) {
    withRoot(change, () => assert.match(faults(ORDER, concept(ORDER)), why));
  }
});

test('planted: the real repository today, guides not yet filed', () => {
  const undo = useBarRoot(path.resolve('.'));
  try {
    const bar = barFor(ORDER);
    if (!bar.ok) assert.match(bar.why, /missing|no guide|studied/);
  } finally { undo(); }
});

test('planted: a concept without scene lines or a point', () => {
  const cases = [
    [(c) => ({ ...c, scenes: [] }), /no `scenes`/],
    [(c) => ({ ...c, scenes: [{ ...c.scenes[0], camera: '' }] }),
      /scene 1 does not say its camera/],
    [(c) => ({ ...c, scenes: [{ ...c.scenes[0], visitor: undefined }] }),
      /visitor/],
    [(c) => ({ ...c, barPoints: c.barPoints.slice(1) }),
      /does not say how it reaches: any-1/],
    [(c) => ({ ...c, barPoints: [] }), /tech-ai-saas-2/]];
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
  assert.ok(gate.run({ order: {}, body: concept(ORDER) }).length > 0);
});

test('a guide\'s points are its list of the least, not its weak versions',
  () => {
    const text = '# T\n\n## Must have\n\n1. One\n   wrapped\n2. Two\n\n'
      + '## Weak versions\n\n- Bad\n';
    assert.deepEqual(pointsOf(text), ['One wrapped', 'Two']);
    // numbered checks under their own headings, the selling ones too
    const split = '# T\n\n## Look\n\n1. One\n\n## It still sells\n\n'
      + '2. Price?\n\n## Scene principles\n\n- idea\n\n'
      + '## For a small business\n\nWords.\n';
    assert.deepEqual(pointsOf(split), ['One', 'Price?']);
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
