// No turn under a seat's name holds text that no seat returned: what the
// code knows (a new version filed) is an event line.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { hearConcept } from './lib/concept-talk.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { reviewTalk } from './lib/picture-talk.mjs';
import { mendTalk, upSeats } from './lib/talk-seats.mjs';
import { settle } from './lib/talks.mjs';

const YES = 'The new work settles my point.';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'own-words-'));

/** A seat that says its line, or confirms; `said` collects every word
 * handed to the code. */
const seat = (said) => async (q) => {
  said.push(YES);
  const line = /Say (so )?in one line/.test(q.task);
  return { text: line ? YES : JSON.stringify({ settled: true, words: YES }),
    model: 'm', costUsd: 0, units: {} };
};

function check(talks, said) {
  const turns = talks.flatMap((t) => t.turns);
  for (const x of turns.filter((t) => t.kind !== 'event')) {
    for (const part of x.text.split('; ')) {
      assert.ok(said.includes(part), `${x.by} (${x.kind}): ${x.text}`);
    }
  }
  assert.equal(talks.at(-1).state, 'confirmed');
  assert.ok(turns.some((x) => x.kind === 'event'), 'no event line');
  assert.equal(turns.at(-1).text, YES);
}

test('concept: the director reads two versions', async () => {
  const said = ['The hero is flat.'];
  const talks = [];
  const at = (version) => ({ talks: { talks, save: () => {} },
    reviews: [], doc: { record: { envelope: { version } } } });
  const base = { job: 'J-own' };
  const deps = { ask: seat(said), jobsRoot: tmp() };
  await hearConcept(at(1), { kind: 'review', whole: [said[0]] }, base, deps);
  await hearConcept(at(2), { kind: 'review', whole: [], approved: true },
    base, deps);
  check(talks, said);
});

test('picture: the director reads the remade picture', async () => {
  const said = ['The light is flat.'];
  const file = path.join(tmp(), 'order.json');
  fs.writeFileSync(file, JSON.stringify({ client: 'c' }));
  const ctx = { file, step: 'website-visuals', jobNumber: 'J-own',
    made: { role: 'generation-specialist' },
    deps: { ask: seat(said), jobsRoot: tmp() } };
  await reviewTalk(ctx, { version: 'aaa', ok: false, points: [said[0]] });
  await reviewTalk(ctx, { version: 'bbb', ok: true, points: [] });
  check(JSON.parse(fs.readFileSync(file, 'utf8')).talks, said);
});

test('people: the judge reads the new take', async () => {
  const said = ['The hand has six fingers.'];
  const dir = tmp();
  const p = peopleTalks({ job: 'J-own', dir, ask: seat(said) });
  await p.heard({ key: 'k', bytes: Buffer.from('one'),
    verdict: { believed: false, change: said[0] } });
  await p.heard({ key: 'k', bytes: Buffer.from('two'),
    verdict: { believed: true, change: '' } });
  check(JSON.parse(fs.readFileSync(path.join(dir, 'people', 'talks.json'),
    'utf8')), said);
});

for (const part of ['direction-a', 'screens-home']) {
  test(`app-look ${part}: mended and read again`, async () => {
    const said = ['The text is cut off.'];
    const talks = [];
    let done = 0;
    const up = upSeats(async (_, task) =>
      (await seat(said)({ task })).text);
    await mendTalk(talks, { id: `J-own/${part}/x`, channel: 'app-look',
      opener: 'creative-director', answerer: 'web-developer',
      points: [said[0]], look: async () => (done ? [] : [said[0]]),
      remake: async () => { done += 1;
        return { version: 'bbb', file: `${part}.png` }; },
      up, save: () => {} });
    check(talks, said);
  });
}

test('work handed over by an act is an event, never the maker\'s answer',
  async () => {
    const talks = [];
    const spec = (handed) => ({ id: 'J-own/h', channel: 'hand-over',
      opener: 'creative-director', answerer: 'web-developer',
      about: 'Is it usable?', handed, save: () => {},
      read: async () => ({ settled: true, words: YES }) });
    await settle(talks, spec('Version 1 is handed over.'));
    assert.deepEqual(talks[0].turns.map((x) => x.kind),
      ['ask', 'event', 'confirm']);
    await settle(talks, spec('Version 1 is handed over.'));
    assert.equal(talks.length, 1);
    await settle(talks, spec('Version 2 is handed over.'));
    assert.equal(talks.length, 2, 'a new version is a new talk');
  });
