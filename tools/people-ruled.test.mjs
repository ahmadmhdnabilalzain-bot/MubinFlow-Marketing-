// A ruling on a refused picture that does not stand changes the next paid
// take: the maker does what the manager said.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { had, ruled } from './lib/had-testkit.mjs';
import { shootJudged } from './lib/people-shoot.mjs';
import { peopleTalks } from './lib/people-talk.mjs';

const ORDER = 'Turn the face to the window.';
const world = (stands) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
  const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => ({
    text: q.task.includes('"stands"') ? ruled(ORDER, stands)
      : had('I have it.') }) });
  const talks = () => JSON.parse(fs.readFileSync(
    path.join(dir, 'people', 'talks.json'), 'utf8'));
  return { talk, talks };
};
/** A shot whose takes are believed from take `from` on. */
async function shot(w, from) {
  const made = [];
  const take = (how, words) => {
    made.push([how, words]);
    return { bytes: Buffer.from(`${made.length}`), prompt: 'p',
      costUsd: 1 };
  };
  const got = await shootJudged({
    first: () => take('first'),
    change: (_t, words) => take('change', words),
    fresh: () => take('fresh'),
    faceless: () => take('faceless'),
    judge: async (bytes) => ({ believed: Number(bytes) >= from,
      change: `tell ${bytes}`, words: `Verdict ${bytes}.` }),
    heard: (read) => w.talk.heard({ key: 'k', ...read }) });
  return { got, made };
}

test('does not stand: the next take carries the ruling', async () => {
  const w = world(false);
  const { made } = await shot(w, 4);
  assert.deepEqual(made.at(-1), ['change', ORDER]);
  const [t] = w.talks();
  assert.equal(t.state, 'confirmed');
  assert.ok(t.acted, 'the take made after the ruling is its act');
  assert.match(t.turns.at(-1).text, /after the ruling/);
});

test('a refusal after the ruled take is a talk of its own', async () => {
  const w = world(false);
  await shot(w, 5);
  const [first, second] = w.talks();
  assert.ok(first.acted);
  assert.equal(second.turns.find((x) => x.kind === 'again').text,
    'Verdict 4.');
});

test('stands: the shot goes on as before', async () => {
  const { made } = await shot(world(true), 4);
  assert.equal(made.at(-1)[0], 'fresh');
});
