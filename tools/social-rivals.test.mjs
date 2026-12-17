// LEDGER 4nm: fourteen social media rivals, a capability matrix and a
// measured table. Each rule has a planted fault that must fail.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  checkMatrix, checkMeasure, checkRivalsFile, RIVAL_HOSTS,
} from './lib/social-rivals.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const clone = (x) => structuredClone(x);
const rivals = load('org/social-rivals.json');
const matrix = load('org/social-matrix.json');
const measure = load('org/social-measure.json');
const has = (bad, needle) => assert.ok(
  bad.some((b) => b.includes(needle)), `${needle} in ${bad}`);

test('4nm: the live files hold', () => {
  assert.deepEqual(checkRivalsFile(rivals), []);
  assert.deepEqual(checkMatrix(matrix, rivals, root), []);
  assert.deepEqual(checkMeasure(measure, rivals, root), []);
});

test('4nm: the fourteen named rivals are the list', () => {
  assert.equal(RIVAL_HOSTS.length, 14);
  assert.deepEqual(rivals.rivals.map((r) => r.host).sort(),
    [...RIVAL_HOSTS].sort());
});

test('4nm: a rival dropped fails', () => {
  const r = clone(rivals);
  r.rivals = r.rivals.filter((x) => x.id !== 'whalar');
  has(checkRivalsFile(r), 'whalar.com is missing');
  const m = clone(matrix);
  m.rivals = m.rivals.filter((x) => x !== 'edelman');
  has(checkMatrix(m, rivals, root), 'matrix drops rival edelman');
});

test('4nm: a row a rival holds with no holder and no gap fails', () => {
  const m = clone(matrix);
  const row = m.rows.find((r) => r.id === 'community-management');
  row.ours = [];
  has(checkMatrix(m, rivals, root), 'community-management: held by a rival');
  row.gap = { reason: 'later', unit: '' };
  has(checkMatrix(m, rivals, root), 'a gap needs a reason and a unit');
  row.gap = { reason: 'later', unit: 'w-community' };
  assert.deepEqual(checkMatrix(m, rivals, root), []);
});

test('4nm: a holder file that is gone fails', () => {
  const m = clone(matrix);
  m.rows[0].ours.push('skills/no-such-pack/SKILL.md');
  has(checkMatrix(m, rivals, root), 'no-such-pack');
});

test('4nm: a rival with no row fails', () => {
  const m = clone(matrix);
  for (const r of m.rows) r.rivals = r.rivals.filter((x) => x !== 'monks');
  has(checkMatrix(m, rivals, root), 'monks holds no matrix row');
});

test('4nm: a measured table older than 30 days fails', () => {
  const day = 86_400_000;
  const at = Date.parse(measure.measuredOn);
  assert.deepEqual(checkMeasure(measure, rivals, root, at + 30 * day), []);
  has(checkMeasure(measure, rivals, root, at + 31 * day), 'days old');
});

test('4nm: a measured row missing or without verdicts fails', () => {
  const m = clone(measure);
  m.rows = m.rows.filter((r) => r.rival !== 'ogilvy');
  has(checkMeasure(m, rivals, root), 'no row for ogilvy');
  const n = clone(measure);
  delete n.rows[0].notYet;
  has(checkMeasure(n, rivals, root), 'needs verdicts');
  const k = clone(measure);
  k.runFile = 'lab/w-social-beat/measure/none.json';
  has(checkMeasure(k, rivals, root), 'is not kept');
});

const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const rowOf = (id) => matrix.rows.find((r) => r.id === id);

test('4nm: stories are held in plan, cost, gate and post', () => {
  const r = rowOf('stories');
  // Built, but its looks wait for a side-by-side (4ns).
  assert.ok(r.gap === undefined || /4ns/.test(r.gap.reason.join(' ')));
  for (const f of ['packages/package-plan/src/plan.ts',
    'packages/spec-cost/src/lines.ts', 'packages/beat-gate/src/gate.ts',
    'packages/piece-post/src/words.ts']) {
    assert.ok(r.ours.includes(f), f);
    assert.match(read(f), /story/, `${f} no longer knows a story`);
  }
});

test('4nm: live selling is a playbook of the pack, sourced, tested', () => {
  const r = rowOf('social-commerce');
  assert.equal(r.gap, undefined);
  const pb = 'skills/social-media-manager/playbooks/live-selling-show.md';
  assert.ok(r.ours.includes(pb));
  assert.match(read('skills/social-media-manager/SKILL.md'),
    /playbooks\/live-selling-show\.md/);
  assert.match(read(pb), /\[S41001\]/);
  assert.match(read('skills/social-media-manager/sources.md'),
    /## S41001/);
  assert.match(read('evals/social-media-manager/scenarios.md'),
    /live selling show for a gift shop/);
  assert.match(read('evals/social-media-manager/rubric.md'),
    /live selling show for a gift shop/);
});

test('4nm: a closed row that loses its holder file fails', () => {
  const m = clone(matrix);
  rowOf('stories');
  const row = m.rows.find((x) => x.id === 'stories');
  row.ours = ['skills/social-media-manager/playbooks/no-such.md'];
  has(checkMatrix(m, rivals, root), 'no-such.md');
});
