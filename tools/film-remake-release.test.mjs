// A shot with both paid takes spent is shot again only on a release of the
// ruling against the film: one more for each release.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import { remade } from './lib/film-remake.mjs';
import { TAKES } from './lib/people-takes.mjs';

const say = async (who, move) => (move === 'shot'
  ? JSON.stringify({ scene: 'A baker lifts warm bread from a stone oven.',
    words: 'A new shot.' })
  : JSON.stringify({ reshoot: ['s1'], words: 'Again.' }));
const released = { by: 'account-manager', kind: 'event', released: true,
  text: 'Shoot the oven again.' };
const talk = (...turns) => ({ stands: false,
  turns: [{ kind: 'ruling', text: 'Change the oven shot.' }, ...turns] });
const go = (takes, t) => remade({ points: 'the oven is dull', recut: {},
  shots: [{ id: 's1', seconds: 5, scene: 'An oven.', takes }], say,
  talk: t });

test('both takes paid, no release: no new shot', async () => {
  const got = await go(TAKES, talk());
  assert.equal(got.recut?.scenes?.s1, undefined);
});

test('one release, one more shot; spent again, none', async () => {
  const got = await go(TAKES, talk(released));
  assert.ok(got.recut.scenes.s1);
  const after = await go(TAKES + 1, talk(released));
  assert.equal(after.recut?.scenes?.s1, undefined);
});
