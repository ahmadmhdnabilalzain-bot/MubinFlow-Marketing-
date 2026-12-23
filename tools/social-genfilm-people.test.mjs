// LEDGER 4zj: the bar for people holds for films too. Frames of each
// shot that shows people go to the realism judge before the shots are
// joined; a shot that looks made stops the film. The judge is a
// stand-in; the frames are cut from a real small film by ffmpeg.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { looksRealDoor, shotsLookMade }
  from './lib/social-genfilm-people.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fp-'));
const film = path.join(dir, 'shot.mp4');
spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
  'testsrc=size=90x160:rate=10:duration=2', '-pix_fmt', 'yuv420p', film]);
const MADE = [{ id: 's1', file: film, seconds: 2 }];

const door = (youngest, believed, seen) => looksRealDoor({
  age: async (bytes) => { seen.push(bytes.length); return { youngest,
    ok: true }; },
  judge: async () => ({ believed, change: 'waxy skin' }) });

test('4zj: a shot whose people look made is named and refused', async () => {
  const seen = [];
  const got = await shotsLookMade(MADE, { looksReal: door(40, false, seen) });
  assert.match(got, /shot s1 looks made: waxy skin/);
  assert.ok(seen[0] > 100, 'a real frame was cut');
});

test('4zj: believed people pass; a shot with nobody is not judged',
  async () => {
    assert.equal(await shotsLookMade(MADE,
      { looksReal: door(40, true, []) }), '');
    assert.equal(await shotsLookMade(MADE,
      { looksReal: door('nobody', false, []) }), '');
  });

test('4zj: the film is stopped before the join, by the real ports', () => {
  const src = (f) => fs.readFileSync(new URL(`./lib/${f}`, import.meta.url),
    'utf8');
  const run = src('social-genfilm.mjs');
  const at = run.indexOf('await shotsLookMade(made, d)');
  assert.ok(at > 0 && at < run.indexOf('await d.join('));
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
