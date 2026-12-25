// The comparing seat's yes or no is its own words: where the comparison
// filed none, the seat is asked, and code writes nothing for it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildTalks, matched, ranked, MAKER, OPENER }
  from './lib/build-talk.mjs';
import { read, world } from './lib/build-match-testkit.mjs';

const OWN = 'I looked at it beside the references and I take it.';

async function compared(kind, entry, reply) {
  const w = world();
  const asked = [];
  const ask = async ({ task }) => {
    asked.push(task);
    const text = task.startsWith('You compared')
      ? reply : 'I have it.';
    return { model: 'claude-opus-5-6', costUsd: 0, text };
  };
  await buildTalks({ file: w.file, jobNumber: 'J1',
    deps: { ask, jobsRoot: w.dir } }, kind, entry);
  return { asked, talk: read(w.file).talks.find((t) => t.to === MAKER) };
}
const yes = JSON.stringify({ settled: true, words: OWN });
const said = (t) => t.turns.filter((x) => x.by === OPENER
  && x.kind !== 'event').map((x) => x.text);

for (const [kind, entry] of [
  ['bar-compare', ranked({ record: '1|build|a', weaker: false,
    returns: [] })],
  ['build-match', matched({ record: '1|build|a', verdict: 'match',
    note: '' })]]) {
  test(`${kind}: a pass with no words filed is said by the seat`,
    async () => {
      const got = await compared(kind, entry, yes);
      assert.equal(got.talk.state, 'confirmed');
      assert.deepEqual(said(got.talk), [OWN]);
    });
}

test('the seat asked for its words is shown what the comparison found',
  async () => {
    const got = await compared('bar-compare', ranked({ record: '1|build|a',
      weaker: false, place: 4, of: 5, returns: [],
      points: [{ id: 'B2', yes: true, saw: 'the menu opens smoothly' }] }),
    yes);
    const task = got.asked.find((t) => t.startsWith('You compared'));
    assert.match(task, /the menu opens smoothly/);
    assert.match(task, /"place":4/);
  });

test('a seat that does not take it leaves the talk open', async () => {
  const got = await compared('build-match', matched({ record: '1|build|a',
    verdict: 'match', note: '' }),
  JSON.stringify({ settled: false, words: 'The hero is missing.' }));
  assert.notEqual(got.talk.state, 'confirmed');
  assert.ok(said(got.talk).includes('The hero is missing.'));
});

test('a difference with no note is never confirmed, whatever is said',
  async () => {
    const got = await compared('build-match', matched({ record: '1|build|a',
      verdict: 'differs', note: '' }), yes);
    assert.notEqual(got.talk.state, 'confirmed');
    assert.ok(!said(got.talk).some((x) => /approved picture/.test(x)));
  });
