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
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { keptRecord } from './lib/genfilm-prepared-kit.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';

const ORDER = 'Show the oven door shut.';
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((x) => ({ ...x,
  seconds: 4 })) };

/** `refuses(n)` says whether place take `n` is refused. */
function world({ stands = false, refuses = () => true,
  taste = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'film-refused-'));
  const record = path.join(dir, 'record.json');
  keptRecord(record);
  let rulings = 0;
  const talk = peopleTalks({ job: 'J-9', dir, ask: async (c) => {
    // the two seats of a "stands": the refusal here is of taste
    const lift = lifting(c.task, 'light');
    if (lift) return { text: lift };
    if (c.task.startsWith(TALK_FORM.rule)) {
      rulings += 1;
      return { text: ruled(ORDER, stands) };
    }
    return { text: c.task.startsWith(TALK_FORM.have) ? had('I have it.')
      : had('The hand is wrong.') };
  } });
  let looked = 0;
  const pictures = [];
  const fault = { dies: false };
  const doors = { talk, list: textList(dir),
    picture: async (a) => {
      if (fault.dies) throw new Error('the render call died');
      const bytes = Buffer.from(`picture ${pictures.length + 1}`);
      pictures.push({ ...a, bytes });
      return { bytes, costUsd: 0.1 };
    },
    judge: async ({ kind }) => (kind === 'place' && refuses(looked += 1)
      ? { believed: false, change: 'the hand is wrong',
        ...(taste !== null && { taste }),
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
  const rows = () => openRows(path.join(dir, 'order.json'));
  return { run, release, places, rows, pictures, dir, fault,
    rulings: () => rulings };
}

test('a film picture made under a ruling has the refused one and its prompt',
  async () => {
    const w = world();
    for (let n = 0; n < 3; n += 1) await w.run().catch(() => {});
    const paid = w.places().length;
    assert.equal(paid, 2, 'two paid makes');
    const last = w.places().at(-1);
    w.release(1);
    await w.run().catch(() => {});
    assert.equal(w.places().length, 3, 'one release, one make');
    const next = w.places().at(-1);
    // a place alone: the writer has the refused one, the image model none
    assert.deepEqual(next.refs, []);
    assert.deepEqual(next.files.map((f) => String(f.bytes)),
      [String(last.bytes)]);
    assert.ok(next.prompt.includes(ORDER), 'the manager\'s words');
    assert.ok(next.prompt.includes('the prompt it was made from'));
    assert.ok(next.prompt.includes(last.prompt.slice(0, 40)));
  });

test('two refused takes, ruled: does not stand, so nothing more is bought',
  async () => {
    const w = world();
    await w.run().catch(() => {});
    assert.equal(w.places().length, 2, 'two paid makes');
    assert.equal(w.rulings(), 1, 'the manager ruled on the first run');
    const paid = w.pictures.length;
    for (let n = 0; n < 3; n += 1) await assert.rejects(async () => {
      const got = await w.run();
      if (got.error) throw new Error(got.error);
    });
    assert.equal(w.pictures.length, paid, 'no more paid makes');
    assert.equal(w.rulings(), 1);
    assert.equal(w.rows().length, 1);
    assert.equal(w.rows()[0].to, 'account-manager');
    assert.ok(w.rows()[0].why.includes(ORDER), 'the row names the ruling');
  });

test('two refused takes, ruled: stands, so it goes on with no new make',
  async () => {
    const w = world({ stands: true, refuses: (n) => n <= 2 });
    await w.run().catch(() => {});
    assert.equal(w.rulings(), 1);
    const first = w.places()[0].prompt.slice(0, 80);
    const ofFirst = () => w.places().filter((p) =>
      p.prompt.startsWith(first)).length;
    assert.equal(ofFirst(), 2, 'no third make of the ruled picture');
    const paid = w.pictures.length;
    for (let n = 0; n < 3; n += 1) await w.run().catch(() => {});
    assert.equal(w.pictures.length, paid, 'no more paid makes');
    assert.equal(w.rulings(), 1);
    assert.deepEqual(w.rows(), []);
  });

for (const [name, taste] of [['missing', null], ['unreadable', 'yes']]) {
  test(`ruled "stands" with a ${name} taste is not of taste: held`,
    async () => {
      const w = world({ stands: true, taste });
      for (let n = 0; n < 3; n += 1) await w.run().catch(() => {});
      assert.equal(w.places().length, 2);
      assert.equal(w.rulings(), 1);
      assert.equal(w.rows().length, 1);
    });
}

test('a crash between the saved talk and its row: the rerun files the row',
  async () => {
    const w = world();
    await w.run().catch(() => {});
    assert.equal(w.rows().length, 1);
    const [row] = w.rows();
    fs.rmSync(path.join(w.dir, 'held.json'));
    assert.deepEqual(w.rows(), [], 'saved talk, no row');
    await w.run().catch(() => {});
    assert.deepEqual(w.rows().map((r) => r.matter), [row.matter]);
    assert.equal(w.places().length, 2, 'no more paid makes');
  });

test('a released take whose render dies is taken up, one picture for it',
  async () => {
    const w = world();
    await w.run().catch(() => {});
    const paid = w.places().length;
    w.release(1);
    w.fault.dies = true;
    await w.run().catch(() => {});
    w.fault.dies = false;
    for (let n = 0; n < 3; n += 1) await w.run().catch(() => {});
    assert.equal(w.places().length, paid + 1);
  });
