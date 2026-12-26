// A film's picture made under a ruling gets the manager's words and the
// refused work: the picture and its prompt. Real film road, stand-in seats.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { keptRecord } from './lib/genfilm-prepared-kit.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';

const ORDER = 'Show the oven door shut.';
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((x) => ({ ...x,
  seconds: 4 })) };

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'film-refused-'));
  const record = path.join(dir, 'record.json');
  keptRecord(record);
  const talk = peopleTalks({ job: 'J-9', dir, ask: async (c) => ({
    text: c.task.startsWith(TALK_FORM.rule) ? ruled(ORDER, false)
      : c.task.startsWith(TALK_FORM.have) ? had('I have it.')
        : had('The hand is wrong.') }) });
  const pictures = [];
  const doors = { talk, list: textList(dir),
    picture: async (a) => {
      const bytes = Buffer.from(`picture ${pictures.length + 1}`);
      pictures.push({ ...a, bytes });
      return { bytes, costUsd: 0.1 };
    },
    judge: async ({ kind }) => (kind === 'place'
      ? { believed: false, change: 'the hand is wrong',
        words: 'The hand is wrong.' }
      : { believed: true, words: 'Real.' }) };
  const run = () => makeGenFilm({ w: { film: FILM }, id: 'p1', dir,
    plate: Buffer.from('p'), approved: true, d: { ...fakePorts([]),
      prepared: undefined, modelRecord: record,
      parts: partsDoors([], doors) } });
  /** A person releases `n` takes of the refused picture's talk. */
  const release = (n) => {
    const [open] = JSON.parse(fs.readFileSync(
      path.join(dir, 'people', 'talks.json')));
    fs.writeFileSync(path.join(dir, 'people', 'releases.json'),
      JSON.stringify(Array.from({ length: n }, () => ({ talk: open.id,
        by: 'A. Person', on: '2026-12-25' }))));
  };
  const places = () => pictures.filter((p) => p.kind === 'place');
  return { run, release, places };
}

test('a film picture made under a ruling has the refused one and its prompt',
  async () => {
    const w = world();
    for (let n = 0; n < 3; n += 1) await w.run().catch(() => {});
    const paid = w.places().length;
    assert.equal(paid, 2, 'two paid makes');
    // the third no in a row takes the talk to the manager
    w.release(1);
    await w.run().catch(() => {});
    assert.equal(w.places().length, 3, 'one release, one make');
    const last = w.places().at(-1);
    w.release(2);
    await w.run().catch(() => {});
    assert.equal(w.places().length, 4, 'one more release, one make');
    const next = w.places().at(-1);
    assert.equal(String(next.refs.at(-1)), String(last.bytes));
    assert.ok(next.prompt.includes(ORDER), 'the manager\'s words');
    assert.ok(next.prompt.includes('made from this prompt'));
    assert.ok(next.prompt.includes(last.prompt.slice(0, 40)));
  });
