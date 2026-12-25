// The picture talk (org/talk-channels.json, people-judge): another take is
// a fact of code; the yes or no is the judge's own words.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { judgePeople } from './lib/people-judge.mjs';
import { peopleTalks } from './lib/people-talk.mjs';

const read = (dir) => JSON.parse(fs.readFileSync(
  path.join(dir, 'people', 'talks.json'), 'utf8'));
const world = (reply = 'unused') => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'people-'));
  const asked = [];
  const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => {
    asked.push(q);
    return { text: reply };
  } });
  return { dir, asked, talk };
};
const heard = (w, bytes, verdict) => w.talk.heard({ key: 'k', bytes,
  verdict });
const spoken = (t) => t.turns.filter((x) => x.kind !== 'event')
  .map((x) => [x.kind, x.text]);

test('a remade picture is an event; the judge speaks its verdict',
  async () => {
    const w = world();
    await heard(w, 'a', { believed: false, words: 'The hands are wrong.' });
    await heard(w, 'b', { believed: true, words: 'This one is a person.' });
    const [t] = read(w.dir);
    assert.deepEqual(spoken(t), [['again', 'The hands are wrong.'],
      ['confirm', 'This one is a person.']]);
    assert.equal(t.turns.filter((x) => x.kind === 'event').length, 2);
    assert.doesNotMatch(JSON.stringify(t), /made again|Believed/);
    assert.deepEqual(w.asked, [], 'the verdict had words: no new call');
  });

test('a yes with no words is asked of the judge, never written for it',
  async () => {
    const w = world('{"settled":true,"words":"I accept the new take."}');
    await heard(w, 'a', { believed: false, words: 'The eyes are dead.' });
    await heard(w, 'a', { believed: false, words: 'The eyes are dead.' });
    assert.equal(read(w.dir)[0].state, 'open', 'no new take, no move');
    await heard(w, 'b', { believed: true });
    const [t] = read(w.dir);
    assert.equal(w.asked.length, 1);
    assert.deepEqual(spoken(t).at(-1),
      ['confirm', 'I accept the new take.']);
  });

test('the look itself carries the judge\'s words', async () => {
  const got = await judgePeople({ bytes: 'x', models: {},
    cut: () => [{ name: 'c.jpg', bytes: 'y' }],
    ask: async (q) => ({ text: q.step === 'locate'
      ? '{"boxes":[{"what":"face","x":0,"y":0,"w":1,"h":1}]}'
      : '{"believed":true,"youngest":40,"words":"A real person."}' }) });
  assert.equal(got.words, 'A real person.');
});
