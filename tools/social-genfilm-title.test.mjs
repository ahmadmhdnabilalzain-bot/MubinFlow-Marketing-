// 5ax: the Blender hero title is part of the film flow, with its check
// before anything is paid. Fake doors, and one real ffmpeg overlay.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { noTitleAsked, overlayTitle, titleFaults, titleOrder,
  titleRuleFaults } from './lib/social-genfilm-title.mjs';
import { kitParts, kitPlan } from './lib/social-genfilm-kit.mjs';
import { queued, writeState } from './lib/title-queue.mjs';
import { guidesFor } from './lib/social-guides.mjs';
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
  layTitle: async (_f, pieces) => { log.push({ name: 'layTitle',
    arg: pieces }); },
  effects: async (_f, cues) => { log.push({ name: 'effects', arg: cues });
    return cues; } });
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
  assert.ok(n.indexOf('title') < n.indexOf('shot'));
  assert.ok(n.indexOf('join') < n.indexOf('layTitle'));
  const order = log.find((l) => l.name === 'title').arg;
  assert.equal(order.piece, 'hero');
  assert.equal(order.shape, '16:9');
  assert.equal(r.title.pieces[0].piece, 'hero');
  assert.equal(r.title.pieces[0].seconds, 3.5);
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
  assert.match(await bad({ title: undefined }), /no title or sound door/);
  assert.match(await bad({ effects: undefined }), /no title or sound door/);
  assert.match(await bad({ titleCheck: async () => ({ seconds: 99 }) }),
    /does not fit/);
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
  const order = titleOrder({ ...FILM, shape: SHAPES.upright },
    { words: 'SEVEN DAYS', piece: 'hero' });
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
  overlayTitle(film, [{ file: t, at: 1 }]);
  const pixel = (at) => [...spawnSync('ffmpeg', ['-v', 'error', '-ss',
    String(at), '-i', film, '-frames:v', '1', '-vf', 'crop=2:2:32:32',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']).stdout.subarray(0, 3)];
  assert.ok(pixel(0.5)[0] < 30, `before: ${pixel(0.5)}`);
  assert.ok(pixel(1.5)[0] > 150, `during: ${pixel(1.5)}`);
});

const beat = (kind) => ({ ...SPOKEN, prepared: { beatSheet: { kind } } });

test('5ax: a trailer or launch film with no title is refused, a social '
  + 'film is not, and a brief that asks for none gets none', () => {
  assert.match(titleRuleFaults(beat('trailer'), {}).join(), /trailer film/);
  assert.match(titleRuleFaults(beat('launch'), {}).join(), /launch film/);
  assert.deepEqual(titleRuleFaults(beat('social'), {}), []);
  const none = { mustNotSay: ['No title cards, please'] };
  assert.deepEqual(titleRuleFaults(beat('trailer'), none), []);
  assert.match(titleRuleFaults({ ...beat('social'), title: TITLE }, none)
    .join(), /asks for no title/);
  assert.equal(noTitleAsked({ mustNotSay: ['no job title of a person'] }),
    '');
});

test('5ax: the flow refuses a launch film with no title before anything '
  + 'is paid', async () => {
  const log = [];
  const r = await make({ ...SPOKEN, prepared: { beatSheet: {
    kind: 'launch' } } }, doors(log));
  assert.match(r.error, /launch film carries a hero title/);
  assert.equal(log.filter((l) => ['shot', 'speech'].includes(l.name)).length,
    0);
});

test('5ax: the writer is told the title field and when it is wanted', () => {
  const en = { languages: ['en'] };
  const g = guidesFor(['film'], en);
  assert.match(g, /film\.title/);
  assert.match(g, /trailer or launch must carry it/);
  assert.match(g, /cards\?: \[/);
  assert.match(guidesFor(['film'], { ...en, mustNotSay: ['no title'] }),
    /asks for no title/);
});

const SET = { ...TITLE, mark: { words: 'M' }, closing: { words: 'BOOK' },
  cards: [{ shot: 2, words: 'DAY TWO' }] };

test('5ax: the mark opens, a card sits on its cut, the hero comes before '
  + 'the closing card and none overlaps', () => {
  const parts = kitParts(SET).map((p) => ({ ...p, seconds: { card: 2,
    hero: 3 }[p.piece] ?? 3 }));
  const got = kitPlan(parts, [5, 5, 5]);
  assert.deepEqual(got.map((p) => [p.piece, p.at]), [['studio-mark', 0],
    ['card', 5], ['hero', 9], ['closing', 12]]);
  assert.throws(() => kitPlan(parts, [2, 2, 2]), /does not fit/);
  assert.throws(() => kitPlan(parts.map((p) => ({ ...p, shot: 9 })), [9, 9]),
    /names shot 9/);
  assert.deepEqual(titleFaults({ title: SET }), []);
  assert.equal(titleFaults({ title: { ...TITLE, cards: [{ shot: 1,
    words: 'x' }] } }).length, 1);
});

test('5ax: each piece of the set is ordered, and the deep hit lands with '
  + 'the hero title', async () => {
  const log = [];
  const d = { ...doors(log), titleCheck: async () => ({ seconds: 1 }),
    title: async (order, dir) => { log.push({ name: 'title', arg: order });
      return { file: path.join(dir, `${order.piece}.mov`), seconds: 1,
        landsAt: 0.5 }; } };
  const r = await make({ ...FILM, title: { ...TITLE, mark: { words: 'M' },
    closing: { words: 'BOOK' } } }, d);
  assert.equal(r.error, undefined, r.error);
  // asked once before payment, and once to be laid
  assert.deepEqual(log.filter((l) => l.name === 'title').map((l) =>
    l.arg.piece), ['studio-mark', 'hero', 'closing', 'studio-mark', 'hero',
    'closing']);
  const hit = log.find((l) => l.name === 'effects').arg
    .filter((c) => c.kind === 'impact').map((c) => c.at);
  assert.ok(hit.includes(r.title.hitAt), `${hit} ${r.title.hitAt}`);
});

test('5ax: a hit the sound step could not lay holds the film', async () => {
  const r = await make(FILM, { ...doors([]), effects: async () => {
    throw new Error('mix broke'); } });
  assert.match(r.error, /deep hit was not laid: mix broke/);
  assert.equal(r.file, undefined);
});

test('5ax: a render still queued holds the film and says to run it '
  + 'again', async () => {
  const log = [];
  const r = await make(FILM, { ...doors(log), title: async () => ({
    pending: true, why: 'rendering' }) });
  assert.match(r.error, /still being made \(hero rendering\)/);
  assert.equal(r.unprepared, true);
  // no wait after payment: a reused shot is bought again past four runs
  assert.deepEqual(log.filter((l) => ['shot', 'speech', 'portrait']
    .includes(l.name)), []);
});

test('5ax: a title render is a queued job: started once, taken up if it '
  + 'died, and read back when done', () => {
  const dir = tmp();
  let starts = 0;
  const start = () => { starts += 1; return process.pid; };
  const ask = () => queued({ order: {}, dir, name: 'x.mov', start });
  assert.deepEqual(ask(), { pending: true, why: 'queued' });
  assert.deepEqual(ask(), { pending: true, why: 'rendering' });
  assert.equal(starts, 1);
  writeState(dir, 'x.mov', { status: 'running', pid: 2 ** 22 });
  assert.match(ask().why, /taken up again/);
  assert.equal(starts, 2);
  writeState(dir, 'x.mov', { status: 'failed', error: 'boom' });
  assert.match(ask().why, /boom/);
  const file = path.join(dir, 'x.mov');
  fs.writeFileSync(file, 'v');
  writeState(dir, 'x.mov', { status: 'done', result: { file } });
  assert.deepEqual(ask(), { file });
});
