// The cards-drop talk: a card the reader or the ranker dropped is answered
// once by its writer, the dropper confirms, and the drop stands.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from './talk-probes/cards-drop.mjs';

test('one talk for a writer\'s set of cards, and the drop stands',
  async () => {
    const { rec, asked } = await run();
    const talks = rec.talks.filter((t) => t.channel === 'cards-drop');
    assert.ok(talks.length);
    for (const t of talks) {
      assert.equal(t.state, 'confirmed');
      assert.deepEqual(t.turns.map((x) => x.kind).filter((k) => k !== 'event'),
        ['ask', 'answer', 'confirm']);
      assert.ok(['quality-reviewer', 'graphic-designer'].includes(t.asker));
      assert.notEqual(t.asker, t.to);
    }
    // one call each way for a set, never one for each card
    assert.equal(asked.length, talks.length * 2);
    const keys = talks.map((t) => t.id);
    assert.equal(new Set(keys).size, keys.length);
    const dropped = [...rec.readerDropped, ...rec.judgeDropped];
    assert.ok(dropped.every((x) => !rec.kept.some((k) => k.id === x.id)));
  });

test('a silent writer is asked twice, then the run stops', async () => {
  await assert.rejects(run({ silent: true }), /talk/);
});
