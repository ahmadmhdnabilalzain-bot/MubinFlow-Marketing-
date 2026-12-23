// LEDGER 4oa: a row of the placeholder logo library or a brand pack
// leaves the gap list only with a winning verdict file named in it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from './logo-rows.mjs';
import { applyAll, applyRow, gapReason, lines, markFile, slugOf,
  standingProblems, VERDICT_DIRS }
  from './lib/logo-rows.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const verdict = (outcome, over = {}) => {
  const r = rounds(outcome, over);
  return { row: 'amber-bird', logo: 'finch', rounds: [{ ...r, round: 1 },
    { ...r, round: 2 }] };
};
const rounds = (outcome, over) => ({ kind: 'logo', round: 1, outcome,
  at: '2026-12-18T09:00:00.000Z',
  oursOriginality: 4, rivalOriginality: 5, logo: 'finch', ours: { type: 6,
  colour: 6,
      layout: 6, imagery: 6 }, rivalScores: { type: 6, colour: 6, layout: 6,
      imagery: 6 }, falls: outcome === 'win' ? [] : [{ criterion:
        'originality', ours: 4, floor: 6 }], ...over });
const row = () => ({ url: ['https://horizonx.so/logos/', 'amber-bird'],
  ours: ['packages/vector-kit/src/svg.ts'], gap: { reason: ['x'], unit:
    'placeholder-logo-library' } });

function tmpRoot(v) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lr-'));
  fs.mkdirSync(path.join(dir, VERDICT_DIRS.logo), { recursive: true });
  fs.cpSync(path.join(ROOT, 'packages/logo-library/src'),
    path.join(dir, 'packages/logo-library/src'), { recursive: true });
  if (v) fs.writeFileSync(path.join(dir, VERDICT_DIRS.logo, 'amber-bird.json'),
    JSON.stringify(v));
  return dir;
}

test('4oa: a win names its verdict file and leaves the gap list', () => {
  const dir = tmpRoot(verdict('win'));
  try {
    const r = applyRow(dir, 'logo', row());
    assert.equal(r.gap, undefined);
    assert.ok(r.ours.includes(`${VERDICT_DIRS.logo}/amber-bird.json`));
    assert.ok(r.ours.includes('packages/vector-kit/src/svg.ts'));
    assert.ok(r.ours.some((x) => x.endsWith('marks-nature.ts')));
    assert.deepEqual(standingProblems(dir, r), []);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('4oa: a loss stays a gap, with the scores and the next change', () => {
  const dir = tmpRoot(verdict('lose'));
  try {
    const r = applyRow(dir, 'logo', row());
    assert.equal(r.gap.unit, 'placeholder-logo-library');
    const text = r.gap.reason.join('');
    assert.match(text, /originality 4\/5/);
    assert.match(text, /Next: draw the idea with a fresher construction/);
    for (const l of r.gap.reason) assert.ok(l.length <= 70, l);
    assert.ok(!r.ours.some((x) => x.includes('verdicts/')));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('4oj: on hold a row stays a gap marked not judged', () => {
  const dir = tmpRoot(verdict('win'));
  try {
    const r = applyRow(dir, 'logo', row(), true);
    assert.match(r.gap.reason.join(''), /Not judged \(4oj\)/);
    assert.equal(r.gap.unit, 'placeholder-logo-library');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('4op: a win made before the cut leaves the row a gap', () => {
  for (const at of ['2026-12-18T02:59:59.000Z', undefined]) {
    const dir = tmpRoot(verdict('win', { at }));
    try {
      const r = applyRow(dir, 'logo', row());
      assert.match(r.gap.reason.join(' '), /^not judged \(4op\):/);
      assert.ok(!r.ours.some((x) => x.includes('verdicts/')));
      const wrong = { ...r, gap: undefined };
      wrong.ours = [...r.ours, `${VERDICT_DIRS.logo}/amber-bird.json`];
      assert.match(standingProblems(dir, wrong).join(), /count \(4op\)/);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }
});

test('4oa: a row with no verdict is left as it is', () => {
  const dir = tmpRoot(null);
  try {
    const r = row();
    assert.equal(applyRow(dir, 'logo', r), r);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('planted fault: ours with no gap and a losing verdict fails', () => {
  const dir = tmpRoot(verdict('lose'));
  try {
    const r = applyRow(dir, 'logo', row());
    delete r.gap;
    r.ours.push(`${VERDICT_DIRS.logo}/amber-bird.json`);
    assert.match(standingProblems(dir, r).join(), /not both wins/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('planted fault: ours with no gap and no verdict file fails', () => {
  const dir = tmpRoot(verdict('win'));
  try {
    const r = applyRow(dir, 'logo', row());
    r.ours = r.ours.filter((x) => !x.includes('verdicts/'));
    assert.match(standingProblems(dir, r).join(), /must name one verdict/);
    r.ours.push(`${VERDICT_DIRS.logo}/missing.json`);
    assert.match(standingProblems(dir, r).join(), /no verdict file/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('planted fault: a verdict of another row fails', () => {
  const dir = tmpRoot(verdict('win', {}));
  try {
    const f = path.join(dir, VERDICT_DIRS.logo, 'amber-bird.json');
    const v = JSON.parse(fs.readFileSync(f, 'utf8'));
    v.row = 'blue-orbit';
    fs.writeFileSync(f, JSON.stringify(v));
    const r = applyRow(dir, 'logo', row());
    assert.match(standingProblems(dir, r).join(), /the verdict is for/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('4oa: every mark of the library is drawn in one marks file', () => {
  assert.match(markFile(ROOT, 'finch'), /marks-nature\.ts$/);
  assert.equal(markFile(ROOT, 'no-such-logo'), null);
});

test('4oa: lines are wrapped short and the slug is the last part', () => {
  for (const l of lines('word '.repeat(60))) assert.ok(l.length <= 70);
  assert.equal(slugOf({ url: 'https://horizonx.so/logos/x' }), 'x');
  assert.match(gapReason(verdict('lose').rounds[1], 'logo').join(''),
    /short on originality/);
});

test('4oa: the real catalogue stands on its verdicts and is in step', () => {
  for (const part of ['b', 'd', 'd2', 'd3']) {
    const rows = JSON.parse(fs.readFileSync(path.join(ROOT,
      'org/horizonx-catalogue', `${part}.json`), 'utf8'));
    for (const r of rows) assert.deepEqual(standingProblems(ROOT, r), []);
  }
  assert.equal(main(['--check']), 0);
});

test('4oj: --check writes nothing, and --judged reads the verdicts', () => {
  const bytes = () => ['b', 'd', 'd2', 'd3'].map((part) => fs.readFileSync(
    path.join(ROOT, 'org/horizonx-catalogue', `${part}.json`), 'utf8'));
  const before = bytes();
  const judged = Object.values(applyAll(ROOT, false));
  const stale = judged.filter((o, i) => o.text !== before[i]).length;
  assert.equal(main(['--check', '--judged']), stale ? 1 : 0);
  assert.deepEqual(bytes(), before);
  // applied with the judge on, no row moves to ours that cannot stand
  for (const o of judged) {
    for (const r of JSON.parse(o.text)) {
      assert.deepEqual(standingProblems(ROOT, r), []);
    }
  }
});
