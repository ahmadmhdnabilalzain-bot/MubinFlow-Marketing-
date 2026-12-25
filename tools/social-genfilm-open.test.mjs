// The film method review's open points: a take is tied to what it tested,
// a failed pair backs nothing, the national dress ruling judges people
// and dress, a restyle passes the word rules, a spoken take that cannot
// be made holds the reel where the client sees it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { keptRecord } from './lib/genfilm-prepared-kit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { keepResult, RECORD } from './lib/social-genfilm-models.mjs';
import { madeFile, passedTakes, readMade }
  from './lib/social-genfilm-prepared.mjs';
import { ruleFaults } from './lib/social-genfilm-rules.mjs';
import { makeFilm } from './lib/social-film.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'open-'));
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })) };

async function make(dir, film = FILM) {
  const log = [];
  const modelRecord = path.join(dir, 'record.json');
  if (!fs.existsSync(modelRecord)) keptRecord(modelRecord);
  const d = { ...fakePorts(log), prepared: undefined, modelRecord,
    parts: partsDoors(log, { list: textList(dir) }) };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d, approved: true });
  return { r, tests: log.filter((l) => l.name === 'shot'
    && String(l.arg.shot).startsWith('test')).length };
}

test('a passing take counts only for the script it tested', async () => {
  const dir = tmp();
  assert.equal((await make(dir)).r.error, undefined);
  assert.equal((await make(dir)).tests, 0);
  const other = { ...FILM, shots: [FILM.shots[0], { ...FILM.shots[1],
    scene: 'A tray of date rolls slides onto the counter' }] };
  const again = await make(dir, other);
  assert.equal(again.r.error, undefined);
  assert.equal(again.tests, 1);
  assert.equal(readMade(madeFile(dir, 'p1')).testTake.length, 2);
});

test('a failed pair is no evidence for a model', () => {
  const dir = tmp();
  const file = path.join(dir, 'record.json');
  fs.copyFileSync(RECORD, file);
  const take = { pass: false, moreReal: 'happy_wan', shot: {},
    files: [{ model: 'happy_wan' }] };
  assert.equal(keepResult({ id: 'p1', take, index: 0, file, dir }), false);
});

const faults = (words) => ruleFaults({ film: { shots: [] }, dir: tmp(),
  plan: [], list: { shotList: [], story: { line: words } } })
  .filter((f) => /Emirati/.test(f));

test('the ruling judges people and dress, not a word', () => {
  assert.deepEqual(faults('a cup of Emirati coffee'), []);
  assert.deepEqual(faults('a shirt, no kandura'), []);
  assert.equal(faults('an Emirati woman smiles').length, 1);
  assert.equal(faults('a man in a kandura').length, 1);
});

test('a restyle passes the same word rules', async () => {
  const d = { restyle: async () => { throw new Error('asked'); } };
  const r = await makeGenFilm({ w: { film: { from: 'c1', mode: 'restyle',
    scene: 'a man in a kandura at the counter' } }, plate: Buffer.from('p'),
  id: 'p1', dir: tmp(), d, files: {} });
  assert.equal(r.unprepared, true);
  assert.match(r.error, /Emirati/);
});

test('a spoken take that cannot be made holds the reel', async () => {
  const w = { kind: 'reel', motion: { component: 'x', dialogue: {
    speaker: { look: 'A baker' }, line: 'Come by.' } } };
  const got = await makeFilm({ w, id: 'p1', dir: tmp(), plate: Buffer
    .from('p'), mp: { render: async () => ({ ok: true, film: 'f.mp4',
    sheet: 's.png', frames: [], measures: { lengthMs: 1,
      framesWritten: 1 } }) }, gen: async () => ({ unprepared: true,
    error: 'the film is not prepared' }) });
  if (!got.unprepared) assert.fail(JSON.stringify(got));
  assert.match(got.error, /spoken take/);
});

test('the order reads a passed take from the film\'s own file', () => {
  const dir = tmp();
  const passed = () => passedTakes(dir, 'p1');
  assert.equal(passed(), 0);
  const put = (testTake) => fs.writeFileSync(madeFile(dir, 'p1'),
    JSON.stringify({ testTake }));
  put([{ pass: false }]);
  assert.equal(passed(), 0);
  put([{ pass: false }, { pass: true }]);
  assert.equal(passed(), 2);
});
