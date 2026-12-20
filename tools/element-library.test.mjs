// LEDGER 4tl, 4tj: the element library of ours. The catalogue is valid,
// our counts are recounted from source (never taken on trust), every
// kind has a target above HorizonX's, and the library is never sold.
// The count-target test fails until each kind has enough elements that
// passed every check; it names the gap (docs/plan/element-library.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHECKS, KINDS, catalogue, catalogueProblems, passedCount, passes,
  existing, isReady, recordFiles, records, recount, recordProblems,
  sellingHits, standing,
} from './lib/element-library.mjs';
import { statusLines } from './element-library.mjs';

const clone = (x) => structuredClone(x);
const good = (id, kind) => ({ id, kind, family: 'orbs', madeBy: 'gateway',
  licence: 'ours-never-sold', costUsd: 0.1, inputs: [],
  checks: Object.fromEntries(CHECKS.map((c) => [c, 'pass'])) });

test('the catalogue is valid and covers every kind', () => {
  assert.deepEqual(catalogueProblems(catalogue()), []);
  assert.deepEqual(catalogue().kinds.map((k) => k.id).sort(),
    [...KINDS].sort());
});

test('theirs are the recorded sitemap counts', () => {
  const k = Object.fromEntries(catalogue().kinds.map((x) =>
    [x.id, x.theirs]));
  assert.equal(k['models-3d'], 520);
  assert.equal(k.sounds, 4853);
  assert.equal(k['ui-elements'], 354);
  assert.equal(k.mockups, 46);
});

test('what we have is recounted from source, and is a list', async () => {
  const n = await recount();
  assert.deepEqual(Object.keys(n).sort(), [...KINDS].sort());
  for (const [id, v] of Object.entries(n)) {
    assert.ok(Number.isInteger(v) && v >= 0, id);
  }
  assert.ok(n.shaders > 0 && n.cursors > 0 && n.mockups > 0);
});

test('existing is computed: the scan plus the kind records',
  async () => {
  const cat = catalogue();
  for (const k of cat.kinds) assert.equal(k.existing, undefined, k.id);
  const scan = async () => Object.fromEntries(KINDS.map((id) => [id, 10]));
  const none = () => ({ records: [] });
  const base = await existing(cat, none, scan);
  assert.equal(base.cursors, 10);
  const two = (id) => ({ records: id === 'cursors'
    ? [good('a', 'cursors'), good('b', 'cursors')] : [] });
  const more = await existing(cat, two, scan);
  assert.equal(more.cursors, 12);
  assert.equal(more.shaders, 10);
  const real = await existing(cat);
  for (const id of KINDS) assert.ok(real[id] >= 0, id);
});

test('every target is above theirs (broader, 4tl)', () => {
  for (const k of catalogue().kinds) {
    assert.ok(k.single ? k.target >= k.theirs : k.target > k.theirs, k.id);
  }
});

test('standing counts passed records against the target', () => {
  const cat = catalogue();
  const read = (id) => ({ records: id === 'cursors'
    ? [good('a', 'cursors'), good('b', 'cursors'), (() => {
      const r = good('c', 'cursors'); r.checks.quality = 'held'; return r;
    })()] : [] });
  const row = standing(cat, read).find((s) => s.id === 'cursors');
  assert.equal(row.passed, 2);
  assert.equal(row.target, cat.kinds.find((k) => k.id === 'cursors')
    .target);
  assert.equal(standing(cat, read).find((s) => s.id === 'shaders').passed,
    0);
});

test('the status command lists every kind and says how many are short', () => {
  const lines = statusLines();
  for (const id of KINDS) {
    assert.ok(lines.some((l) => l.startsWith(id)), id);
  }
  assert.ok(lines.some((l) => /^\d+ of 11 kinds short of target$/.test(l)));
  assert.ok(lines.some((l) => /^\d+ records refused by the guidelines/
    .test(l)));
  const full = catalogue();
  const rows = standing(full).map((r) => ({ ...r, passed: r.target }));
  assert.ok(statusLines(full, rows).some((l) =>
    /^0 of 11 kinds short/.test(l)));
});

test('each unit has its own record file, read by kind', () => {
  const f = recordFiles('ui-elements');
  assert.ok(f.includes('ui-elements-lib2a.json'), f.join());
  assert.ok(records('ui-elements').records.length >= 10);
  assert.ok(records('ui-elements').records.every((r) =>
    r.kind === 'ui-elements'));
  // a kind never swallows the files of another kind
  for (const id of KINDS) {
    for (const file of recordFiles(id)) {
      assert.ok(file === `${id}.json` || file.startsWith(`${id}-`), file);
    }
  }
  assert.deepEqual(recordFiles('worlds-3d'), ['worlds-3d.json']);
});

test('ready means every check but quality passes and quality is held', () => {
  const r = good('a', 'cursors');
  assert.equal(isReady(r), false); // quality passed: it counts as passed
  r.checks.quality = 'held';
  assert.equal(isReady(r), true);
  for (const c of CHECKS.filter((x) => x !== 'quality')) {
    const x = clone(r); x.checks[c] = 'fail';
    assert.equal(isReady(x), false, c);
  }
  const rows = standing(catalogue(), (id) => ({ records: id === 'cursors'
    ? [r, good('b', 'cursors')] : [] }));
  const row = rows.find((x) => x.id === 'cursors');
  assert.equal(row.ready, 1);
  assert.equal(row.passed, 1);
});

test('never sold: no order-facing code reads the library', () => {
  assert.deepEqual(sellingHits(), []);
});

test('planted: one failed or held check means it does not count', () => {
  const r = good('a', 'shaders');
  assert.equal(passes(r), true);
  for (const c of CHECKS) {
    for (const v of ['fail', 'held']) {
      const x = clone(r); x.checks[c] = v;
      assert.equal(passes(x), false, `${c} ${v}`);
    }
  }
  const y = clone(r); delete y.checks.quality;
  assert.equal(passedCount([r, y]), 1);
});

test('planted: bad records are named', () => {
  const r = good('a', 'shaders');
  r.licence = 'sold'; r.costUsd = -1; r.family = ' '; r.kind = 'cursors';
  r.checks.quality = 'maybe';
  const p = recordProblems(r, 'shaders').join('\n');
  for (const re of [/never-sold/, /costUsd/, /family is empty/,
    /kind is not shaders/, /quality is not/]) assert.match(p, re);
});

test('planted: target at or below theirs, duplicates, missing kind', () => {
  const c = clone(catalogue());
  c.kinds[0].target = c.kinds[0].theirs;
  c.kinds[1] = { ...c.kinds[0] };
  c.kinds.pop();
  const p = catalogueProblems(c).join('\n');
  assert.match(p, /target must be above theirs/);
  assert.match(p, /duplicate kind/);
  assert.match(p, /kind svg-to-3d is missing/);
  const one = clone(catalogue());
  const s = one.kinds.find((k) => k.single);
  s.target = 0;
  assert.match(catalogueProblems(one).join('\n'), /svg-to-3d/);
});

test('planted: a duplicate record id and a record in the wrong kind', () => {
  const c = catalogue();
  const read = (id) => ({ records: id === 'cursors'
    ? [good('x', 'cursors'), good('x', 'cursors'), good('y', 'icons')]
    : [] });
  const p = catalogueProblems(c, read).join('\n');
  assert.match(p, /duplicate record x/);
  assert.match(p, /kind is not cursors/);
});

test('planted: the selling scan sees a read of the library', () => {
  const read = () => "import x from '../org/element-library.json'";
  assert.ok(sellingHits(['packages/worker-service/src'], read).length > 0);
  const clean = () => 'const a = 1';
  assert.deepEqual(sellingHits(['packages/worker-service/src'], clean),
    []);
});
