// The concept-bar talk: a concept the blind judge narrows is answered by
// its maker; the judge confirms or the managing director rules.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from './talk-probes/concept-bar.mjs';

test('the judge is answered and can lift its narrowing', async () => {
  const w = await run({ lifts: true });
  const [t] = w.talks;
  assert.equal(t.state, 'confirmed');
  assert.deepEqual([t.asker, t.to], ['creative-director', 'copywriter']);
  assert.match(t.turns.find((x) => x.kind === 'answer').text, /writer answers/);
  assert.deepEqual(w.narrow, []);
});

for (const stands of [true, false]) {
  test(`after three rounds a ruling stands=${stands} decides`, async () => {
    const w = await run({ lifts: false, stands });
    const [t] = w.talks;
    assert.equal(t.turns.filter((x) => x.kind === 'ruling').length, 1);
    assert.equal(t.ruler, 'managing-director');
    assert.deepEqual(w.narrow, stands ? [] : [1, 2, 3, 4, 5]);
  });
}
