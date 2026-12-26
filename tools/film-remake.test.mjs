// A film that fails the bar goes back to its makers in the judge's words,
// line by line: free changes first, then one more paid take of the shot at
// fault, and after a ruling one more go. Real film road, stand-in seats.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openRows } from './lib/held-rows.mjs';
import test from 'node:test';
import { readBar } from './lib/film-bar.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { standInPng } from './lib/social-pictures.mjs';

const WHY = 'the hook does not open on the bread\nand the pour is mute';
const lines = (bad) => Object.fromEntries(readBar().aspects.map((a, i) =>
  [a.id, bad && i < 2 ? { pass: false, seen: WHY.split('\n')[i] }
    : { pass: true, seen: `${a.id} is met` }]));
const say = (o) => JSON.stringify(o);

/** One film of two shots. `good(film)` says whether the joined film meets
 * the bar; `seats` are the editor, the specialist and the manager. */
function bench(good, seats = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'remake-'));
  const log = [];
  const said = [];
  const d = { ...fakePorts(log), job: 'INT-remake',
    join: async (files, out) => fs.writeFileSync(out, files.map((f) =>
      `${path.basename(f)}=${fs.readFileSync(f)}`).join('|')),
    shot: async (a) => {
      log.push({ name: 'shot', arg: a });
      return { bytes: Buffer.from(`mp4:${a.prompt}`), costUsd: 0.1 };
    },
    // the same file has the same last frame, as ffmpeg gives it
    lastFrame: async (f, out) => fs.writeFileSync(out, Buffer.concat([
      standInPng(), fs.readFileSync(f)])),
    compareBar: async (out) => ({ aspects:
      lines(!good(fs.readFileSync(out, 'utf8'))) }),
    barSay: async (role, step, task) => {
      said.push({ role, step, task });
      const own = seats[step] ?? (step === 'have' ? () => had('I have it.')
        : () => had('nothing'));
      return own(task, role);
    } };
  const run = () => makeGenFilm({ w: { film: { shots: [
    { scene: 'a baker lifts a tray', seconds: 3 },
    { scene: 'bread on a board', seconds: 3 }] } },
  plate: Buffer.from('p'), id: 'p1', dir, d }).then((r) => (r?.error
    ? Object.assign(new Error(r.error), r) : null), (e) => e);
  const takes = (id) => log.filter((l) => l.name === 'shot'
    && l.arg.shot === id).length;
  const json = (f) => JSON.parse(fs.readFileSync(path.join(dir, f)));
  return { dir, d, run, takes, said, talks: () => json('p1-bar.json').talks,
    rows: () => openRows(path.join(dir, 'order.json')) };
}

const breadFirst = (film) => film.indexOf('p1-s2') < film.indexOf('p1-s1');

test('every line reaches the editor whole; a free change remakes it',
  async () => {
    const b = bench(breadFirst, { answer: () => say({
      words: 'I open on the board of bread.', order: ['s2', 's1'] }) });
    const e = await b.run();
    assert.equal(e, null, e?.message);
    const asked = b.said.find((x) => x.step === 'answer');
    assert.equal(asked.role, 'film-editor');
    for (const line of WHY.split('\n')) assert.match(asked.task,
      new RegExp(line));
    assert.deepEqual([b.takes('s1'), b.takes('s2')], [1, 1]);
    const [t] = b.talks();
    assert.equal(t.state, 'confirmed');
    assert.ok(t.turns.some((x) => x.by === 'film-editor'
      && x.text === 'I open on the board of bread.'));
  });

test('a line only a new shot meets: that shot is made once more',
  async () => {
    const b = bench((film) => film.includes('flour on the hands'), {
      answer: () => say({ words: 'Only a new bread shot can do it.',
        reshoot: ['s2'] }),
      shot: () => say({ words: 'I add the hands.',
        scene: 'bread on a board, flour on the hands' }) });
    const e = await b.run();
    assert.equal(e, null, e?.message);
    assert.equal(b.said.find((x) => x.step === 'shot').role,
      'generation-specialist');
    assert.deepEqual([b.takes('s1'), b.takes('s2')], [1, 2]);
  });

test('a new first shot does not buy the second one again', async () => {
  const b = bench((film) => film.includes('flour on the hands'), {
    answer: () => say({ words: 'The tray shot again.', reshoot: ['s1'] }),
    shot: () => say({ words: 'With hands.',
      scene: 'a baker lifts a tray, flour on the hands' }) });
  const e = await b.run();
  assert.equal(e, null, e?.message);
  assert.deepEqual([b.takes('s1'), b.takes('s2')], [2, 1]);
});

test('takes spent and no free change left: held once, all of it shown',
  async () => {
    const b = bench(() => false, {
      answer: () => say({ words: 'A new bread shot.', reshoot: ['s2'] }),
      shot: (task) => say({ words: 'Again.', scene: `bread, warmer light ${
        task.length}` }),
      rule: () => ruled('Open on the bread.', false) });
    const e = await b.run();
    assert.match(e.message, /held against the bar/);
    assert.equal(e.held?.to, 'account-manager');
    assert.equal(b.takes('s2'), 2);
    assert.match(e.message, /does not open on the bread/);
    assert.match(e.message, /s2 2 of 2 takes/);
    await b.run();
    assert.equal(b.takes('s2'), 2);
    assert.equal(b.rows().length, 1);
  });

test('an editor who changes nothing is not the end: the manager rules',
  async () => {
    const b = bench(breadFirst, {
      answer: (task) => say(task.includes('the manager ruled')
        ? { words: 'As ruled.', order: ['s2', 's1'] }
        : { words: 'I would leave it.' }),
      rule: () => ruled('Open on the bread.', false),
      confirm: () => say({ settled: true, words: 'It opens on bread.' }) });
    const e = await b.run();
    assert.equal(e, null, e?.message);
  });

test('after three rounds the maker works on the ruling, the judge confirms',
  async () => {
    const ruling = 'Open on the bread.\nLeave the tray for last.';
    let n = 0;
    const b = bench((film) => breadFirst(film) && n > 2, {
      answer: (task) => {
        n += 1;
        return say(task.includes('the manager ruled')
          ? { words: 'As ruled.', order: ['s2', 's1'] }
          : { words: `Try ${n}.`, seconds: { s1: 3 - n / 4 } });
      },
      rule: () => ruled(ruling, false),
      confirm: () => say({ settled: true, words: 'It opens on the bread.' }) });
    const e = await b.run();
    assert.equal(e, null, e?.message);
    const last = b.said.filter((x) => x.step === 'answer').at(-1);
    assert.ok(last.task.includes(ruling), last.task);
    const [t] = b.talks();
    assert.ok(t.turns.some((x) => x.text === 'It opens on the bread.'));
    assert.equal(b.takes('s1') + b.takes('s2'), 2);
  });

test('a run that dies in the remake is taken up by the next one',
  async () => {
    const b = bench(breadFirst, { answer: () => say({
      words: 'Bread first.', order: ['s2', 's1'] }) });
    const join = b.d.join;
    let joins = 0;
    b.d.join = async (...a) => {
      joins += 1;
      if (joins === 2) throw new Error('the host stopped');
      return join(...a);
    };
    assert.match((await b.run()).message, /host stopped/);
    const e = await b.run();
    assert.equal(e, null, e?.message);
    assert.equal(b.said.filter((x) => x.step === 'answer').length, 1);
    assert.deepEqual([b.takes('s1'), b.takes('s2')], [1, 1]);
  });
