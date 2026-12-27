// A ruling on a refused picture that does not stand changes the next paid
// take: the maker does what the manager said.
import { wordsOf } from './lib/refused-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { had, ruled } from './lib/had-testkit.mjs';
import { shootJudged, takeFiles } from './lib/people-shoot.mjs';
import { peopleTalks } from './lib/people-talk.mjs';

const ORDER = 'Turn the face to the window.';
const world = (stands) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
  const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => ({
    text: q.task.includes('"stands"') ? ruled(ORDER, stands)
      : had('I have it.') }) });
  const talks = () => JSON.parse(fs.readFileSync(
    path.join(dir, 'people', 'talks.json'), 'utf8'));
  return { dir, talk, talks };
};
/** A shot run to its stop on two takes, released once by a person, and
 * run again. Takes are believed from take `from` on. */
async function shot(w, from) {
  const made = [];
  const take = (how, words) => {
    made.push([how, words]);
    return { bytes: Buffer.from(`${made.length}`), prompt: 'p',
      costUsd: 1 };
  };
  const go = () => shootJudged({ files: takeFiles(w.dir, 'one'),
    gate: () => w.talk.gate('k'), spent: () => w.talk.spent({ key: 'k' }),
    first: () => take('first'),
    change: (_t, words) => take('change', words),
    fresh: () => take('fresh'),
    faceless: () => take('faceless'),
    judge: async (bytes) => ({ believed: Number(bytes) >= from,
      change: `tell ${bytes}`, words: `Verdict ${bytes}.` }),
    heard: (read) => w.talk.heard({ key: 'k', ...read }) });
  await assert.rejects(go());
  assert.equal(made.length, 2, 'two takes and no more');
  fs.writeFileSync(path.join(w.dir, 'people', 'releases.json'),
    JSON.stringify([{ talk: w.talks()[0].id, by: 'A. Person',
      on: '2026-12-25' }]));
  const got = await go().catch((e) => e);
  assert.equal(made.length, 3, 'one release, one take');
  return { got, made };
}

test('4k: does not stand: the released take carries the ruling',
  async () => {
    const w = world(false);
    const { made } = await shot(w, 3);
    const [kind, sent] = made.at(-1);
    assert.deepEqual([kind, wordsOf(sent)], ['change', ORDER]);
    const [t] = w.talks();
    assert.equal(t.state, 'confirmed');
    assert.ok(t.acted, 'the take made after the ruling is its act');
    assert.ok(t.turns.some((x) => /after the ruling was accepted/
      .test(x.text)));
    assert.equal(t.turns.at(-1).text, 'Verdict 3.');
  });

test('4k: a released take refused again leaves the ruling due',
  async () => {
    const w = world(false);
    await shot(w, 4);
    const [first, ...more] = w.talks();
    assert.equal(first.acted, undefined);
    assert.equal(more.length, 0);
    const rows = JSON.parse(fs.readFileSync(
      path.join(w.dir, 'people', 'ruled.json'), 'utf8'));
    assert.deepEqual(rows.map((r) => r.words), ['Verdict 3.']);
  });

test('4k: stands: the released take is changed in the judge\'s own words',
  async () => {
    const { made } = await shot(world(true), 3);
    assert.deepEqual(made.at(-1), ['change', 'tell 2']);
  });
