// 5ax: the Blender hero title is part of the film flow, with its check
// before anything is paid. Fake doors, and one real ffmpeg overlay.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { overlayTitle, titleFaults, titleOrder }
  from './lib/social-genfilm-title.mjs';
import { titlePorts } from './lib/social-genfilm-title-ports.mjs';
import { SHAPES } from './lib/social-genfilm-shape.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfti-'));
const TITLE = { words: 'SEVEN DAYS', style: 'futura',
  brand: { primary: '#1B6FA8', accent: '#FFFFFF' } };
const FILM = { ...SPOKEN, title: TITLE };

const doors = (log) => ({ ...fakePorts(log),
  titleCheck: async () => { log.push({ name: 'titleCheck' });
    return { seconds: 3.5 }; },
  title: async (order, dir) => { log.push({ name: 'title', arg: order });
    return { file: path.join(dir, 't.mov'), seconds: 3.5 }; },
  layTitle: async (f, t, at) => { log.push({ name: 'layTitle', arg: at }); } });
const make = (film, d, extra = {}) => makeGenFilm({ w: { film, ...extra },
  plate: Buffer.from('p'), id: 'p2', dir: tmp(), d });

test('5ax: the title is checked before anything is paid, made in the '
  + 'film\'s shape and laid over the end', async () => {
  const log = [];
  const r = await make(FILM, doors(log), { platform: 'youtube',
    kind: 'post' });
  assert.equal(r.error, undefined, r.error);
  const n = log.map((l) => l.name);
  assert.ok(n.indexOf('titleCheck') < n.indexOf('speech'));
  assert.ok(n.indexOf('titleCheck') < n.indexOf('shot'));
  assert.ok(n.indexOf('join') < n.indexOf('layTitle'));
  const order = log.find((l) => l.name === 'title').arg;
  assert.equal(order.piece, 'hero');
  assert.equal(order.shape, '16:9');
  assert.deepEqual(r.title, { file: 't.mov', seconds: 3.5, at: 3.5 });
});

test('5ax: a title that cannot be made stops the film before anything '
  + 'is paid', async () => {
  const bad = async (d) => {
    const log = [];
    const r = await make(FILM, { ...doors(log), ...d });
    assert.equal(log.filter((l) => ['shot', 'speech', 'portrait']
      .includes(l.name)).length, 0);
    return r.error;
  };
  assert.match(await bad({ titleCheck: async () => {
    throw new Error('too short to read'); } }), /too short to read/);
  assert.match(await bad({ title: undefined }), /no title door/);
  assert.match(await bad({ titleCheck: async () => ({ seconds: 99 }) }),
    /the title runs 99 s/);
});

test('5ax: the ask itself is checked', () => {
  assert.deepEqual(titleFaults({}), []);
  assert.deepEqual(titleFaults(FILM), []);
  assert.match(titleFaults({ title: { words: '', style: 'futura' } }).join(),
    /title is/);
});

test('5ax: the real check refuses words too long to read, and a shape '
  + 'no platform has', async () => {
  const { titleCheck } = titlePorts();
  const order = titleOrder({ ...FILM, shape: SHAPES.upright });
  await assert.rejects(titleCheck({ ...order, seconds: 1 }), /too short/);
  await assert.rejects(titleCheck({ ...order, shape: '5:7' }), /shape/);
});

test('5ax: a transparent title is laid over the film\'s end', () => {
  const dir = tmp(); const film = path.join(dir, 'f.mp4');
  const t = path.join(dir, 't.mov');
  const run = (a) => assert.equal(spawnSync('ffmpeg', ['-v', 'error', ...a])
    .status, 0);
  run(['-f', 'lavfi', '-i', 'color=black:s=64x64:r=24:d=2', '-pix_fmt',
    'yuv420p', film]);
  // a title of nothing but a red square, its ground clear
  run(['-f', 'lavfi', '-i', 'color=black@0.0:s=64x64:r=24:d=1,format=rgba,'
    + 'drawbox=x=16:y=16:w=32:h=32:color=red@1:t=fill:replace=1', '-c:v',
  'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', t]);
  overlayTitle(film, t, 1);
  const pixel = (at) => [...spawnSync('ffmpeg', ['-v', 'error', '-ss',
    String(at), '-i', film, '-frames:v', '1', '-vf', 'crop=2:2:32:32',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']).stdout.subarray(0, 3)];
  assert.ok(pixel(0.5)[0] < 30, `before: ${pixel(0.5)}`);
  assert.ok(pixel(1.5)[0] > 150, `during: ${pixel(1.5)}`);
});
