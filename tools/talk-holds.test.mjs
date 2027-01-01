// Every held talk says why and starts again by `reopen`: a maker that
// refuses the ruling, a side that confirms nothing, a ruler that rules
// nothing. `received` checks a ruled redo with the asker by itself.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { onNewWork, reopen } from './lib/talk-ruling.mjs';
import { received } from './lib/talk-seat.mjs';
import { talkProblems } from './lib/talks.mjs';

const NO = '{"settled":false,"words":"The hour is missing."}';
const YES = '{"settled":true,"words":"That has the hour."}';
const RULED = ruled('Say the hour.', false);
const HAD = had('I have it.');

/** Stand-in seats by step; `by.maker` is what the ruled one confirms. */
function world(over = {}) {
  const by = { rule: RULED, doer: HAD, asker: HAD, check: YES, ...over };
  const w = { by, n: { rule: 0, have: 0, check: 0 }, talks: [],
    material: 'v1' };
  const say = async (role, step) => {
    if (step === 'read') return NO;
    if (step === 'confirm') { w.n.check += 1; return w.by.check; }
    w.n[step] += 1;
    if (step === 'rule') return w.by.rule;
    return role === 'creative-director' ? w.by.doer : w.by.asker;
  };
  w.run = async () => received(w.talks, { prefix: 'direction/x',
    channel: 'direction', maker: 'copywriter',
    director: 'creative-director', say,
    handlesHeld: 'test', material: () => w.material,
    act: w.act, redo: async (_asked, isRuling) => {
      if (isRuling) w.material = `${w.material}+`;
    } });
  /** Four passes, each after the longest wait between askings. */
  w.spend = async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    for (let i = 0; i < 4; i += 1) {
      if (i) t.mock.timers.tick(12 * 60 * 60_000);
      await w.again();
    }
  };
  /** A pass straight after the last one: nothing is due yet. */
  w.again = () => w.run().catch(() => {});
  w.release = () => {
    w.talks[0] = reopen(w.talks[0], 'Carry on.');
  };
  w.problem = () => talkProblems(w.talks)[0];
  return w;
}

test('the asker checks a ruled redo without the caller asking', async (t) => {
  const w = world();
  assert.deepEqual(talkProblems([await w.run()]), []);
  assert.equal(w.n.check, 1);
  const no = world({ check: NO });
  await no.spend(t);
  // words cost no make: two noes, the manager once more, a last make
  assert.deepEqual([no.n.check, no.n.rule], [3, 2]);
  assert.match(no.problem(), /hour is missing/);
  assert.match(no.problem(), /ruled and not acted on/);
});

test('a caller\'s own act is checked too', async (t) => {
  const w = world({ check: NO });
  let says = 'first';
  w.act = onNewWork(() => says, async () => { says = 'second'; });
  await w.spend(t);
  assert.equal(w.n.check, 1);
  assert.equal(w.talks[0].acted, undefined);
});

test('a side that still asks after the manager answered is held, then reopened',
  async (t) => {
    const w = world({ doer: '{"confirmed":false,"words":"I will not."}' });
    await w.spend(t);
    assert.equal(w.material, 'v1');
    const asked = w.n.have;
    await w.again();
    assert.equal(w.n.have, asked);
    assert.match(w.problem(), /still asks: I will not\./);
    w.release();
    w.by.doer = HAD;
    assert.deepEqual(talkProblems([await w.run()]), []);
    assert.equal(w.material, 'v1+');
  });

for (const [who, key] of [['doer', 'doer'], ['asker', 'asker']]) {
  test(`a ${who} that confirms nothing: one asking a pass, held, reopened`,
    async (t) => {
      const w = world({ [key]: 'hm' });
      await w.spend(t);
      const asked = w.n.have;
      // the first pass asks both sides, each later pass the silent one
      assert.equal(asked, 5);
      await w.again();
      assert.equal(w.n.have, asked);
      assert.match(w.problem(), /gave no confirmation/);
      w.release();
      w.by[key] = HAD;
      assert.deepEqual(talkProblems([await w.run()]), []);
    });
}

test('a ruler that rules nothing is held and reopened', async (t) => {
  const w = world({ rule: 'hm' });
  await w.spend(t);
  assert.equal(w.n.rule, 4, 'one asking a pass');
  await w.again();
  assert.equal(w.n.rule, 4, 'not before its time');
  assert.match(w.problem(), /asked to rule and gave none/);
  w.release();
  w.by.rule = RULED;
  assert.deepEqual(talkProblems([await w.run()]), []);
  assert.equal(w.n.rule, 5);
});
