// One order, more than one film: neither ever gets the other's ruling,
// words, refused work, count, verdict or release. Real film road,
// stand-in seats.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { keptRecord } from './lib/genfilm-prepared-kit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { pictureKey } from './lib/picture-identity.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';

const ORDER = 'Show the oven door shut.';
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((x) => ({ ...x,
  seconds: 4 })) };

/** Films of one order. `seat.taste`, `.stands`, `.confirms` and `.dies`
 * (the run dies as the manager is asked) may be set between runs. */
function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'two-films-'));
  const record = path.join(dir, 'record.json');
  keptRecord(record);
  const seat = { taste: true, stands: false, confirms: true, dies: false,
    refuses: true };
  const ask = async (c) => {
    if (c.task.startsWith(TALK_FORM.rule)) {
      if (seat.dies) throw new Error('the run died');
      return { text: ruled(ORDER, seat.stands) };
    }
    if (c.task.startsWith(TALK_FORM.have)) {
      return { text: seat.confirms ? had('I have it.')
        : '{"confirmed":false,"words":"Which door?"}' };
    }
    return { text: had('The hand is wrong.') };
  };
  const made = [];
  const run = (id) => {
    const doors = { list: textList(dir),
      talk: peopleTalks({ job: 'J-9', dir, ask }),
      picture: async (a) => {
        const bytes = Buffer.from(`${id} picture ${made.length + 1}`);
        made.push({ ...a, id, bytes });
        return { bytes, costUsd: 0.1 };
      },
      judge: async ({ kind }) => (kind === 'place' && seat.refuses
        ? { believed: false, change: 'the hand is wrong', taste: seat.taste,
          words: 'The hand is wrong.' }
        : { believed: true, words: 'Real.' }) };
    return makeGenFilm({ w: { film: FILM }, id, dir,
      plate: Buffer.from('p'), approved: true, d: { ...fakePorts([]),
        prepared: undefined, modelRecord: record,
        parts: partsDoors([], doors) } }).catch((e) => ({ error:
      e.message }));
  };
  const talks = () => JSON.parse(fs.readFileSync(
    path.join(dir, 'people', 'talks.json')));
  const release = (talk) => fs.writeFileSync(
    path.join(dir, 'people', 'releases.json'),
    JSON.stringify([{ talk, by: 'A. Person', on: '2026-12-25' }]));
  const places = (id) => made.filter((m) => m.kind === 'place'
    && m.id === id);
  const filed = (id) => {
    const file = path.join(dir, `${id}-place-1.png`);
    return fs.existsSync(file) ? String(fs.readFileSync(file)) : null;
  };
  return { dir, seat, run, talks, release, places, filed };
}

test('a consent no of one film is never lifted, nor used by another',
  async () => {
    const w = order();
    w.seat.dies = true;
    await w.run('p1');
    Object.assign(w.seat, { dies: false, taste: false, stands: true });
    await w.run('p2');
    assert.equal(w.places('p2').length, 2, 'its own two takes');
    assert.equal(w.filed('p2'), null, 'a hard no is never lifted');
    await w.run('p1');
    const own = w.places('p1').map((m) => String(m.bytes));
    assert.ok(w.filed('p1') === null || own.includes(w.filed('p1')));
  });

test('a release of one film buys one make, in that film alone',
  async () => {
    const w = order();
    await w.run('p1');
    const [first] = w.talks();
    w.release(first.id);
    await w.run('p2');
    assert.equal(w.places('p2').length, 2, 'its own two takes, no more');
    for (const m of w.places('p2')) {
      assert.ok(!(m.refs ?? []).some((r) => String(r).startsWith('p1')));
      assert.ok(!(m.files ?? []).length);
    }
    await w.run('p1');
    await w.run('p1');
    assert.equal(w.places('p1').length, 3, 'one release, one make');
    await w.run('p2');
    assert.equal(w.places('p2').length, 2);
  });

test('a release under an unconfirmed ruling waits, unspent', async () => {
  const w = order();
  w.seat.confirms = false;
  await w.run('p1');
  assert.equal(w.places('p1').length, 2);
  w.release(w.talks().at(-1).id);
  const got = await w.run('p1');
  assert.equal(w.places('p1').length, 2, 'nothing is bought');
  assert.match(got.error, /release waits, unspent/);
  assert.ok(!fs.existsSync(path.join(w.dir, 'people', 'spent.json')));
});

/** The same order as it stood with one talk filed under an old key. */
async function oldOrder(keyOf) {
  const before = order();
  await before.run('p1');
  const w = order();
  fs.mkdirSync(path.join(w.dir, 'people'));
  const id = `J-9/people-${createHash('sha256').update(keyOf(before))
    .digest('hex').slice(0, 12)}`;
  fs.writeFileSync(path.join(w.dir, 'people', 'talks.json'),
    JSON.stringify([{ ...before.talks()[0], id }]));
  return w;
}

test('a talk under the old key of this very picture holds it', async () => {
  const w = await oldOrder((b) => `place ${b.places('p1')[0].prompt}`);
  const got = await w.run('p1');
  assert.equal(w.places('p1').length, 0, 'nothing is bought');
  assert.match(got.error, /old key/);
});

test('a talk under another work\'s old key speaks for that work alone',
  async () => {
    const w = await oldOrder(() => 'place another piece\'s words');
    await w.run('p1');
    assert.equal(w.places('p1').length, 2, 'its own two takes');
  });

const SHOT = { ...SPOKEN, shots: [{ scene: 'a baker lifts a tray',
  seconds: 3 }], title: undefined, prepared: { beatSheet: { kind: 'social',
  acts: [{ act: 1, shots: ['s1'] }] } } };

/** One-shot films of one order; `seat.real` is the judge's answer. */
function shooting() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'two-shots-'));
  const seat = { real: false };
  const talk = peopleTalks({ job: 'J-9', dir, ask: async (c) => ({
    text: c.task.startsWith(TALK_FORM.rule) ? ruled(ORDER, false)
      : c.task.startsWith(TALK_FORM.have) ? had('I have it.')
        : had('Waxy.') }) });
  const bought = [];
  const run = (id) => makeGenFilm({ w: { film: SHOT }, id, dir,
    plate: Buffer.from('p'), d: { ...fakePorts([]), talk,
      shot: async () => {
        bought.push(id);
        return { costUsd: 0.2, bytes: Buffer.from(`${id} ${bought.length}`) };
      },
      direct: async () => ({ scene: 'a baker at the oven' }),
      looksReal: async () => (seat.real ? { believed: true, words: 'Real.' }
        : { believed: false, change: 'waxy', words: 'Waxy.' }) } })
    .catch((e) => ({ error: e.message }));
  const talks = () => JSON.parse(fs.readFileSync(
    path.join(dir, 'people', 'talks.json')));
  const of = (id) => bought.filter((b) => b === id).length;
  return { dir, seat, run, talks, of };
}

test('the first shot of another film neither acts nor spends the ruling',
  async () => {
    const w = shooting();
    for (let n = 0; n < 3; n += 1) await w.run('p1');
    assert.equal(w.of('p1'), 2);
    const [first] = w.talks();
    w.seat.real = true;
    await w.run('p2');
    assert.equal(w.talks().find((t) => t.id === first.id).acted, undefined);
    assert.equal(w.of('p2'), 1);
    w.seat.real = false;
    fs.writeFileSync(path.join(w.dir, 'people', 'releases.json'),
      JSON.stringify([{ talk: first.id, by: 'A. Person',
        on: '2026-12-25' }]));
    for (let n = 0; n < 4; n += 1) await w.run('p3');
    assert.equal(w.of('p3'), 2, 'p1\'s release buys p3 nothing');
    await w.run('p1');
    await w.run('p1');
    assert.equal(w.of('p1'), 3, 'one release, one make, in its own film');
  });

test('the last door files no picture refused for what no ruling lifts',
  async () => {
    const talk = peopleTalks({ job: 'J-9', dir: fs.mkdtempSync(path.join(
      os.tmpdir(), 'barred-')), ask: async () => ({ text: had('No.') }) });
    const bytes = Buffer.from('a real face');
    await talk.heard({ key: 'k', bytes, carried: null,
      verdict: { believed: false, taste: false, words: 'A real person.' } });
    assert.equal(talk.barred(bytes), true);
    assert.equal(talk.lifted('k'), undefined);
  });

test('a refused take with no prompt on record is still that take',
  async () => {
    const talk = peopleTalks({ job: 'J-9', dir: fs.mkdtempSync(path.join(
      os.tmpdir(), 'no-prompt-')), ask: async () => ({ text: had('No.') }) });
    const bytes = Buffer.from('take');
    await talk.heard({ key: 'k', bytes, carried: null,
      verdict: { believed: false, taste: true, words: 'Flat light.' } });
    assert.equal(String(talk.gate('k').refused.bytes), 'take');
  });

test('a key that names no piece or no model is a fault', () => {
  const all = { piece: 'p1', model: 'm', words: 'w' };
  assert.notEqual(pictureKey(all), pictureKey({ ...all, piece: 'p2' }));
  assert.notEqual(pictureKey(all), pictureKey({ ...all, model: 'n' }));
  assert.throws(() => pictureKey({ ...all, piece: '' }), /piece/);
  assert.throws(() => pictureKey({ ...all, model: undefined }), /model/);
});
