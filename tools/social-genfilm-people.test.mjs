// LEDGER 4zj, 4ox: the bar for people holds for films too. The video
// viewer writes what each shot shows of its people and a judge seat
// weighs those words against the bar before the shots are joined; no
// frame is cut for a model. Viewer and judge are stand-ins.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { looksRealDoor, shotsLookMade }
  from './lib/social-genfilm-people.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fp-'));
const film = path.join(dir, 'shot.mp4');
fs.writeFileSync(film, 'a stand-in film');
const MADE = [{ id: 's1', file: film, seconds: 2 }];
const SEEN = { youngest: 40, seen: ['the skin is smooth and even, with no '
  + 'pores; both hands hold the tray with five fingers each'] };

/** The doors: a stand-in viewer and a stand-in judge seat. */
const door = (seen, believed, log = []) => looksRealDoor({
  watch: async (file) => { log.push({ watched: file }); return seen; },
  ask: async (a) => { log.push(a); return { text: JSON.stringify(
    { believed, tells: [], change: 'waxy skin' }) }; },
  model: 'judge' });

test('4zj: a shot whose people look made is named and refused', async () => {
  const log = [];
  const got = await shotsLookMade(MADE,
    { looksReal: door(SEEN, false, log) });
  assert.match(got, /shot s1 looks made: waxy skin/);
  assert.equal(log[0].watched, film);
  assert.match(log[1].task, /The bar is set by one example/);
  assert.match(log[1].task, /no\s+pores/);
});

test('4ox: the judge is given words, never a frame or the film',
  async () => {
    const log = [];
    await shotsLookMade(MADE, { looksReal: door(SEEN, true, log) });
    assert.deepEqual(log[1].files, []);
    const src = fs.readFileSync(new URL('./lib/social-genfilm-people.mjs',
      import.meta.url), 'utf8');
    assert.doesNotMatch(src, /ffmpeg|frames:v/);
  });

test('4zj: believed people pass; a shot with nobody is not judged',
  async () => {
    assert.equal(await shotsLookMade(MADE,
      { looksReal: door(SEEN, true) }), '');
    const log = [];
    assert.equal(await shotsLookMade(MADE, { looksReal: door(
      { youngest: 'nobody', seen: [] }, false, log) }), '');
    assert.equal(log.length, 1);
  });

test('4zi: a young person, and a shot nobody described, never pass',
  async () => {
    assert.match(await shotsLookMade(MADE, { looksReal: door(
      { ...SEEN, youngest: 12 }, true) }), /looks made/);
    for (const bad of [{}, { youngest: 40, seen: [] }]) {
      await assert.rejects(shotsLookMade(MADE,
        { looksReal: door(bad, true) }), /nobody looked/);
    }
  });

test('4zj: the film is stopped before the join, by the real ports', () => {
  const src = (f) => fs.readFileSync(new URL(`./lib/${f}`, import.meta.url),
    'utf8');
  const run = src('social-genfilm.mjs');
  const at = run.indexOf('await lookedShots(');
  assert.ok(at > 0 && at < run.indexOf('await d.join('));
  assert.match(src('social-genfilm-mend.mjs'), /await shotsLookMade\(made/);
  assert.match(src('social-genfilm-ports.mjs'),
    /looksReal: looksRealDoor\(filmJudges\(o\)\)/);
});

test('4zj: the film maker itself gives no film for a look-made shot',
  async () => {
    const { makeGenFilm } = await import('./lib/social-genfilm.mjs');
    const log = [];
    const got = await makeGenFilm({ w: { film: { shots: [
      { scene: 'a baker lifts a tray', seconds: 3 }] } },
    plate: Buffer.from('p'), id: 'p1', dir: fs.mkdtempSync(path.join(
      os.tmpdir(), 'fm-')), d: { ...fakePorts(log),
      looksReal: async () => ({ believed: false, change: 'waxy' }) } });
    assert.match(got.error, /shot s1 looks made: waxy/);
    assert.ok(!log.some((l) => l.name === 'join'));
  });
