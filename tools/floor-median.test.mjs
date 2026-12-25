// The median of runs (w-ui-floor): each score is the middle of its
// runs, and the figures follow from the medians, not from run one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { median, medianVerdict } from './lib/floor-median.mjs';
import { parseArgs } from './floor-all.mjs';

const { register } = await import('tsx/esm/api');
register();
const c = await import('../packages/contract/src/index.ts');
const sample = JSON.parse(fs.readFileSync(
  'lab/w-floor-all/verdict-card-en-390.json', 'utf8'));
const withType = (v, type, id) => {
  const w = structuredClone(v);
  if (id) w.references.find((r) => r.id === id).scores.type = type;
  else w.ours.type = type;
  return w;
};

test('median of an odd and an even count, nulls left out', () => {
  assert.equal(median([6, 2, 9]), 6);
  assert.equal(median([2, 4]), 3);
  assert.equal(median([null, null]), null);
  assert.equal(median([null, 5, 7]), 6);
});

test('a score most runs left null stays null', () => {
  assert.equal(median([null, 5, null]), null);
  assert.equal(median([2, null]), null);
  const runs = [withType(sample, null), withType(sample, 2),
    withType(sample, null)];
  assert.equal(medianVerdict(runs, c).ours.type, null);
});

test('ours takes the middle of three runs, not the mean or the max', () => {
  const runs = [withType(sample, 6), withType(sample, 2),
    withType(sample, 9)];
  assert.equal(medianVerdict(runs, c).ours.type, 6);
});

test('a reference takes the middle of its runs; figures follow', () => {
  const id = sample.references[0].id;
  const runs = [withType(sample, 5, id), withType(sample, 10, id),
    withType(sample, 10, id)];
  const v = medianVerdict(runs, c);
  assert.equal(v.references[0].scores.type, 10);
  assert.equal(v.best.type, 10);
  assert.equal(v.falls.find((f) => f.criterion === 'type').floor, 10);
  assert.equal(v.outcome, 'fail');
  assert.ok(Math.abs(v.costUsd - sample.costUsd * 3) < 1e-9);
});

test('runs that judged different references are refused', () => {
  const odd = structuredClone(sample);
  odd.references[0].id = 'other.example';
  assert.throws(() => medianVerdict([sample, odd], c),
    /different references/);
});

test('--runs is a whole number from 1 to 9', () => {
  const base = ['--kind', 'ui-component', '--job', 'INT-x', '--subject',
    's', '--out', 'o', '--ours', 'a.png', '--said', 'what I made'];
  assert.equal(parseArgs([...base, '--runs', '3']).runs, '3');
  assert.throws(() => parseArgs([...base, '--runs', '0']), /--runs/);
  assert.throws(() => parseArgs([...base, '--runs', '2.5']), /--runs/);
  assert.throws(() => parseArgs([...base, '--runs', '10']), /--runs/);
});

test('ui-component is a kind with references and aspects', () => {
  const refs = c.marketingReferencesOf('ui-component').map((r) => r.id);
  for (const id of ['ui.shadcn.com', 'radix-ui.com', 'ui.aceternity.com',
    'magicui.design', 'tailwindcss.com', 'untitledui.com', 'heroui.com']) {
    assert.ok(refs.includes(id), id);
  }
  assert.deepEqual(c.marketingAspectsOf('ui-component'), ['type',
    'colour', 'layout', 'icons', 'texture']);
});
