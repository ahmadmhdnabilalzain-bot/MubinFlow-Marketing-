// A confirmed ruling not yet acted on owes two moves: the writer's new work
// and the asker's check of it. The engine's clock has no time for either,
// and no time is not "wait": only a call that broke or said nothing waits.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { recorded, stillWaits } from './lib/talk-ask.mjs';

const SIDES = ['marketing-strategist', 'quality-reviewer'];

/** Ruled "does not stand", both sides have said so, nobody has acted. */
function owed() {
  const at = new Date().toISOString();
  const say = (by, kind) => ({ by, kind, text: `${kind} said.`, at });
  const [to, asker] = SIDES;
  return { id: 't/1', asker, to, ruler: 'managing-director', stands: false,
    state: 'confirmed', askedAt: at, turns: [say(asker, 'ask'),
      say(to, 'answer'), say('managing-director', 'ruling'),
      say(asker, 'confirm'), say(to, 'confirm')] };
}
const pass = (t, min) => t.mock.timers.tick(min * 60_000);
const clocked = (t) =>
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });

for (const who of SIDES) {
  test(`${who}: its move on the ruling is not held back`, async () => {
    const t = owed();
    assert.equal(await stillWaits(t, who), false);
    (await recorded(t, who))('answered');
    assert.equal(await stillWaits(t, who), false);
  });

  test(`${who}: a call that broke waits, longer each time`, async (c) => {
    clocked(c);
    const t = owed();
    for (const gap of [10, 50, 300, 360]) {
      (await recorded(t, who))('failed');
      pass(c, gap - 1);
      assert.equal(await stillWaits(t, who), true, `before ${gap}`);
      pass(c, 1);
      assert.equal(await stillWaits(t, who), false, `at ${gap}`);
    }
  });
}

// a second read: the manager who rules is also the one who asked
test('a manager who asked is not held back from its check', async () => {
  const t = owed();
  const by = (x) => (x.by === t.asker ? { ...x, by: t.ruler } : x);
  Object.assign(t, { asker: t.ruler, turns: t.turns.map(by) });
  (await recorded(t, t.asker))('answered');
  assert.equal(await stillWaits(t, t.asker), false);
});
