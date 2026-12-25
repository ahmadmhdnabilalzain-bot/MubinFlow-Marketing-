// A ruling made after the site is built: before anything else moves, the
// build's signature and the client's approval of it come off, the ruled
// document is made again, and only then is the site built again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { built, of, ruledOrder, run } from './lib/site-ruled-order-testkit.mjs';
import { takeClientActs } from './lib/pick-lock.mjs';
import { buildRound } from './lib/website-state.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const signedBuild = (o) => o.signed.includes('website-build');

test('built and approved, then ruled: taken back before anything moves',
  async () => {
    const o = await ruledOrder('measurement-plan');
    built(o.file);
    const got = run(o, 'yes', 'measurement-plan', 'walk');
    const { seen, state } = got.step;
    assert.ok(!signedBuild(seen), 'the build is stale');
    assert.equal(seen.approved, undefined);
    assert.notEqual(state.step, 'approve');
    assert.ok(got.talk.acted, JSON.stringify(got.step.ran));
    assert.equal(of(got, 'ruled-measurement-plan').length, 1);
    assert.equal(of(got, 'build').length, 1, 'then it is built again');
    // lost after the remake: the next pass builds, and remakes nothing
    const next = run(o, 'yes', 'measurement-plan', 'walk');
    assert.equal(of(next, 'ruled-').length, 0);
    assert.equal(of(next, 'build').length, 1);
    // the approval of the old build does not come back
    takeClientActs(o.file, { approval: { approvedBy: { name: 'The client' },
      at: '2026-01-02T00:00:00Z', version: 1 } });
    assert.equal(read(o.file).approved, undefined);
  });

test('a run lost between the take-back and the remake: the next goes on',
  async () => {
    const o = await ruledOrder('measurement-plan');
    built(o.file);
    const first = run(o, 'yes', 'measurement-plan', 'lose');
    assert.ok(!signedBuild(first.order));
    assert.ok(!first.talk.acted);
    const second = run(o, 'yes', 'measurement-plan', 'walk');
    assert.ok(second.talk.acted);
    assert.ok(!signedBuild(second.order));
  });

test('the ruled change still unmet: the site is not built again',
  async () => {
    const o = await ruledOrder('measurement-plan');
    built(o.file);
    const got = run(o, 'no', 'measurement-plan', 'walk');
    assert.equal(got.step.ran.ok, false);
    assert.equal(of(got, 'build').length, 0);
    assert.ok(!signedBuild(got.order));
  });

test('a document the client approved: shown to them before the build',
  async () => {
    const o = await ruledOrder();
    built(o.file);
    const got = run(o, 'yes', 'arabic-brand-sheet', 'walk');
    assert.equal(of(got, 'build').length, 0);
    assert.ok(got.order.awaiting.some((a) =>
      a.artifact === 'arabic-brand-sheet' && a.version === 2));
    assert.match(got.step.ran.message, /arabic-brand-sheet/);
  });

for (const [name, more] of [['delivered', { delivered: true }],
  ['live', { live: true }]]) {
  test(`${name}: nothing is taken back; it is the client's change request`,
    async () => {
      const o = await ruledOrder('measurement-plan');
      built(o.file, more);
      const got = run(o, 'yes', 'measurement-plan', 'lose');
      assert.ok(signedBuild(got.order));
      assert.ok(got.order.approved);
    });
}

test('a rebuild is a new step of the clock, never the one already done',
  () => {
    const order = { brand: { kind: 'kit' }, records: [{ artifact:
      'website-build', kind: 'make', buildDir: 'build-1' }] };
    assert.equal(buildRound({ step: 'website-build' }, order).round, 2);
    assert.equal(buildRound({ step: 'website-build' }, {}).round, undefined);
  });
