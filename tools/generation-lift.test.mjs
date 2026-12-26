// LEDGER 4yv: the owner lifted the review hold for one social order. A
// generation step runs its review only under a lift that names it (the
// order, the piece, its version, the step, the seat), spent by one use.
// Anything less, or any doubt, stays held.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claimGeneration, inPiece, inStep, stepLifted }
  from './lib/generation-lift.mjs';

const ENTRY = { order: 'demo-social-1', artifact: 'social-piece-p1',
  version: 1, step: 'social', agent: 'copywriter', lifted_by: 'owner',
  date: '2026-12-22', ledger: '4zz', words: 'Yes to both' };

function rig(entry = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lift-'));
  fs.writeFileSync(path.join(dir, 'LEDGER.md'),
    '- **4zz** (2026-12-22) Owner: "Yes to both".\n');
  const cfg = { reviewHold: { held: true,
    lifts: [{ ...ENTRY, ...entry }] } };
  const ask = (o = {}) => inPiece({ order: 'demo-social-1', piece: 'p1',
    runsDir: path.join(dir, 'lifts'), ...o },
  () => claimGeneration(cfg, { kind: o.kind ?? 'social' }, dir));
  return { dir, cfg, ask };
}

test('the named step opens once, then it is spent', () => {
  const r = rig();
  assert.deepEqual(r.ask(), { ledger: '4zz', words: 'Yes to both' });
  assert.equal(r.ask(), null);
});

test('a second version needs its own entry', () => {
  const r = rig();
  r.ask();
  r.cfg.reviewHold.lifts.push({ ...ENTRY, version: 2 });
  assert.ok(r.ask());
  assert.equal(r.ask(), null);
});

test('planted: another order, piece or step stays held', () => {
  const r = rig();
  assert.equal(r.ask({ order: 'demo-social-2' }), null);
  assert.equal(r.ask({ piece: 'p2' }), null);
  assert.equal(r.ask({ kind: 'picture' }), null);
  assert.ok(r.ask(), 'the right one was not spent by the others');
});

test('planted: wrong words, seat or hand stay held', () => {
  for (const bad of [{ words: 'Do anything' }, { ledger: '4zy' },
    { agent: 'generation-specialist' }, { lifted_by: 'lead' }, { date: '' }]) {
    assert.equal(rig(bad).ask(), null, JSON.stringify(bad));
  }
});

test('an unreadable record counts as used', () => {
  const r = rig();
  fs.mkdirSync(path.join(r.dir, 'lifts'));
  fs.writeFileSync(path.join(r.dir, 'lifts',
    'social-piece-p1-social-v1.lift.json'), '{broken');
  assert.equal(r.ask(), null);
});

test('the second shot of a film is its own step', () => {
  const r = rig({ step: 'film-2', agent: 'generation-specialist' });
  const got = inPiece({ order: 'demo-social-1', piece: 'p1',
    runsDir: path.join(r.dir, 'lifts') }, () => [1, 2, 3].map(() =>
    claimGeneration(r.cfg, { kind: 'film' }, r.dir)));
  assert.deepEqual(got.map(Boolean), [false, true, false]);
});

test('outside a piece of an order nothing is lifted', () => {
  const r = rig();
  assert.equal(claimGeneration(r.cfg, { kind: 'social' }, r.dir), null);
});

test('planted: another working folder does not spend the lift again', () => {
  const r = rig();
  assert.ok(r.ask());
  assert.equal(r.ask({ runsDir: path.join(r.dir, 'elsewhere') }), null);
});

test('a lift for named pieces covers their retries, nothing else', () => {
  const r = rig({ pieces: ['p1', 'p2'], artifact: undefined,
    version: undefined, step: undefined, agent: undefined });
  assert.ok(r.ask());
  assert.ok(r.ask(), 'a retry after a crash');
  assert.ok(r.ask({ piece: 'p2', kind: 'picture' }));
  assert.equal(fs.readdirSync(path.join(r.dir, 'lifts')).length, 3);
  assert.equal(r.ask({ piece: 'p3' }), null);
  assert.equal(r.ask({ piece: 'p10' }), null);
  assert.equal(r.ask({ order: 'demo-social-2' }), null);
});

test('the only lift by piece is the four pieces of 4yv', () => {
  const real = JSON.parse(fs.readFileSync(new URL('../org/gen-loop.json',
    import.meta.url), 'utf8'));
  assert.deepEqual(real.reviewHold.lifts.filter((e) => e.pieces)
    .map((e) => [e.order, e.ledger, e.pieces.join()]),
  [['mubinflow-social-1', '4yv', 'p1,p2,p3,p4']]);
});

test('"allow all" reaches the making steps of that site only', () => {
  const steps = ['website-visuals', 'website-build'];
  const r = rig({ artifacts: steps, artifact: undefined,
    version: undefined, step: undefined, agent: undefined });
  const ask = (artifact, order = 'demo-social-1') => inStep({ order,
    artifact, runsDir: path.join(r.dir, 'lifts') },
  () => claimGeneration(r.cfg, { kind: 'website' }, r.dir));
  assert.ok(ask('website-visuals'));
  assert.ok(ask('website-build'));
  assert.ok(ask('website-build'), 'a second page, or a retry');
  assert.equal(ask('website-concept'), null);
  assert.equal(ask('website-build', 'another-site'), null);
  assert.equal(stepLifted(r.cfg, 'demo-social-1', 'website-build', r.dir),
    true);
  assert.equal(stepLifted(r.cfg, 'another-site', 'website-build', r.dir),
    false);
});

test('an order whose own folder is the job\'s claims once, not twice',
  () => {
    const r = rig({ artifacts: ['website-visuals'], artifact: undefined,
      version: undefined, step: undefined, agent: undefined });
    const runsDir = path.join(r.dir, 'jobs', 'demo-social-1', 'lifts');
    assert.ok(inStep({ order: 'demo-social-1', artifact: 'website-visuals',
      runsDir }, () => claimGeneration(r.cfg, { kind: 'picture' }, r.dir)));
  });

test('the real lift by step is our own site\'s, on his words', () => {
  const real = JSON.parse(fs.readFileSync(new URL('../org/gen-loop.json',
    import.meta.url), 'utf8'));
  assert.deepEqual(real.reviewHold.lifts.filter((e) => e.artifacts)
    .map((e) => [e.order, e.ledger, e.words]),
  [['mubinflow-ae-site', '4yq', 'allow all'],
    ['mubinflow-ae-site', '5bl', 'Allow all site reviews']]);
  assert.ok(real.reviewHold.held, 'every other order stays held');
  assert.ok(real.reviewHold.lifts.filter((e) => e.ledger === '5bl')
    .every((e) => e.order === 'mubinflow-ae-site'));
});
