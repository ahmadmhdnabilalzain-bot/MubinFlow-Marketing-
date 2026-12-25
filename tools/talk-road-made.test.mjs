// The make-judge road with the content door: a vague message of each kind
// is sent back with the whole reason and then completed, and no paid make
// starts before the maker has said what it will do.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madeTalk } from './lib/made-talk.mjs';
import { inFull, kindAsked } from './lib/talk-full-testkit.mjs';

const ctx = () => ({ job: { id: 'j1', kind: 'picture', madeBy: 'gateway' },
  cfg: { talk: { reviewers: ['quality-reviewer'],
    makers: { picture: 'graphic-designer' } } },
  record: { talks: [], judged: [] } });

/** Every seat first says something vague, then the whole message. */
function world({ unclear = 0 } = {}) {
  const log = [];
  const vague = new Set();
  let asks = unclear;
  const say = async (seat, step, task) => {
    const kind = kindAsked(task);
    const flag = /"clear"/.test(task) ? { clear: !asks }
      : /"settled"/.test(task) ? { settled: false }
        : /"stands"/.test(task) ? { stands: false }
          : /"confirmed"/.test(task) ? { confirmed: true }
            : /Put "kind"/.test(task) ? { kind: 'disagree' } : {};
    const id = `${seat} ${step} ${Object.keys(flag)}`;
    if (!vague.has(id)) {
      vague.add(id);
      log.push({ seat, vague: true });
      return 'More luxurious.';
    }
    if (flag.clear === false) asks -= 1;
    log.push({ seat, step, flag, task, kind });
    return inFull(task, flag, 'the handle is bent');
  };
  let makes = 1;
  const made = () => ({ files: [] });
  const make = { sheet: () => 'sheet', made, left: () => makes < 2,
    again: async () => {
      if (makes >= 2) return null;
      makes += 1;
      log.push({ paid: true });
      return { words: '', bought: true };
    } };
  return { log, make, seats: { say }, made: () => makes };
}

const run = (w, c = ctx()) => madeTalk(c,
  [{ what: 'the handle is bent' }], w.make, w.seats);

test('every message is whole before it is filed or acted on', async () => {
  const w = world();
  const t = await run(w);
  assert.equal(t.stands, false);
  for (const turn of t.turns.filter((x) => x.kind !== 'event')) {
    assert.doesNotMatch(turn.text, /^More luxurious/);
  }
  assert.match(t.turns.find((x) => x.kind === 'ruling').text, /decision:/);
  assert.match(t.question, /where: [\s\S]*becomes: [\s\S]*how: /);
  const again = w.log.filter((x) => x.task?.includes('Sent back.'));
  assert.ok(again.length >= 4, 'a vague message was not sent back');
});

test('the maker says what it will do before the paid make', async () => {
  const w = world({ unclear: 1 });
  await run(w);
  const paid = w.log.findIndex((x) => x.paid);
  const before = w.log.slice(0, paid).map((x) => x.flag?.clear)
    .filter((x) => x !== undefined);
  assert.deepEqual(before, [false, true]);
});

test('a maker who cannot say it: nothing is made, the talk stays open',
  async () => {
    const w = world({ unclear: 99 });
    const c = ctx();
    await assert.rejects(run(w, c), /nothing is made/);
    assert.equal(w.made(), 1);
    assert.notEqual(c.record.talks[0]?.state, 'confirmed');
  });

test('a seat that never says it whole stops the road', async () => {
  const w = world();
  w.seats.say = async () => 'Simpler.';
  await assert.rejects(run(w), /not whole: Sent back\./);
  assert.equal(w.made(), 1);
});
