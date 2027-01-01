// The cards-drop talk: the writer of a dropped card agrees or objects, the
// dropper confirms or holds, and after three rounds the manager rules
// whether the drop stands.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { marketingTalkRuler } from
  '../packages/engine/src/marketing/talks.ts';
import { run } from './talk-probes/cards-drop.mjs';

const drops = (rec) => rec.talks.filter((t) => t.channel === 'cards-drop');
const moves = (t) => t.turns.map((x) => x.kind).filter((k) => k !== 'event');
const out = (rec) => [...rec.readerDropped, ...rec.judgeDropped]
  .map((x) => x.id);
const count = (t, kind) => moves(t).filter((k) => k === kind).length;
const TALK = 'INT-talk-drop/drops-1-sector-led-quality-reviewer';
const idsOf = (rec) => drops(rec).map((t) => t.id);
/** One card dropped, and it is in none of the six kept. */
const stoodDropped = (rec) => {
  assert.deepEqual(out(rec), ['card-s-3']);
  assert.equal(rec.kept.length, 6);
  assert.equal(rec.kept.filter((k) => k.id === 'card-s-3').length, 0);
};

test('an agreeing writer costs two calls, and the drop stands',
  async () => {
    const { rec, asked } = await run();
    assert.deepEqual(idsOf(rec), [TALK]);
    for (const t of drops(rec)) {
      assert.equal(t.state, 'confirmed');
      assert.deepEqual(moves(t), ['ask', 'answer', 'confirm']);
      assert.notEqual(t.asker, t.to);
    }
    // one call each way for a set, never one for each card
    assert.equal(asked.length, 2);
    stoodDropped(rec);
  });

test('a writer who objects and wins: a card nobody could read stays held',
  async () => {
    const agreed = await run();
    const { rec } = await run({ agrees: false, stands: false });
    assert.deepEqual(idsOf(rec), [TALK]);
    for (const t of drops(rec)) {
      assert.equal(t.state, 'confirmed');
      assert.equal(t.stands, false);
      assert.deepEqual([t.lifted, t.notLifted],
        [false, 'a finding is defect']);
      // the engine's ruler: the lowest seat above both sides
      assert.equal(t.turns.find((x) => x.kind === 'ruling').by,
        marketingTalkRuler(t.asker, t.to));
    }
    // judged again, and no card written for it
    assert.equal(agreed.rec.drafted, 16);
    assert.equal(rec.drafted, 16);
  });

test('a writer who objects and loses leaves the drop standing',
  async () => {
    const { rec } = await run({ agrees: false, stands: true });
    assert.deepEqual(idsOf(rec), [TALK]);
    for (const t of drops(rec)) {
      assert.equal(count(t, 'answer'), 3);
      assert.equal(t.stands, true);
    }
    stoodDropped(rec);
  });

test('a dropper who says no closes nothing: the talk goes on', async () => {
  const { rec } = await run({ agrees: true, yes: false, stands: true });
  assert.deepEqual(idsOf(rec), [TALK]);
  for (const t of drops(rec)) {
    assert.equal(count(t, 'answer'), 3);
    assert.equal(count(t, 'ruling'), 1);
  }
});

test('a silent writer is asked once a run, filed, and told', async () => {
  const { rec, asked } = await run({ silent: true });
  assert.equal(rec.status, 'held');
  assert.match(rec.reasons.join(' '), /gave no answer/);
  const first = asked.filter((q) => q.task === asked[0].task);
  assert.equal(first.length, 1, 'the next asking waits for the clock');
  // on record as silence, and the talk stays open: no count ends it
  const [talk] = drops(rec);
  assert.deepEqual(talk.calls.map((x) => x.end), ['silent']);
  assert.equal(talk.state, 'open');
});
