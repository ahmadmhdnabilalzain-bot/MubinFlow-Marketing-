// Cases for the client file door (run under tsx by tools/social-motion-
// files.test.mjs): what is read of a file's first bytes, what is
// refused in words, what the order keeps, what the steps refuse about a
// file the order lacks, and real renders of a client's Lottie, Rive
// file and 3D model. Prints one JSON line.
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { attachFile, checkFile, filesOfOrder, filesText, kindOfBytes }
  from './social-motion-files.mjs';
import { birbRive, cubeGlb, testClip, tickLottie }
  from './social-motion-files-fixtures.mjs';
import { motionRefusal, renderMotion } from './social-motion.mjs';
import { standInPng } from './social-pictures.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'files-'));
const out = {};
const lottie = await tickLottie();
const rive = birbRive();
const glb = cubeGlb();
const clip = testClip(5);
const junk = Buffer.from('plain words, no model in here');

out.kinds = { glb: kindOfBytes(glb), lottie: kindOfBytes(lottie),
  rive: kindOfBytes(rive), clip: kindOfBytes(clip),
  junk: kindOfBytes(junk) };
const brief = async (name, bytes) => {
  const r = await checkFile({ name, bytes });
  return { ok: r.ok, kind: r.kind, reasons: r.reasons };
};
out.checks = {
  glb: await brief('cube.glb', glb), lottie: await brief('t.json', lottie),
  rive: await brief('b.riv', rive), clip: await brief('c.mp4', clip),
  junk: await brief('notes.txt', junk),
  heavy: await brief('heavy.glb', cubeGlb(50000)),
  short: await brief('short.mp4', testClip(2)),
  bigLottie: await brief('big.json', Buffer.from(`{"v":"5","pad":"${
    'x'.repeat(600_000)}"}`)),
  badLottie: await brief('bad.json', Buffer.from('{"v":"5.7.0"}')),
};
const put = async (name, bytes) => (await attachFile(base, 'c', 'o1',
  { name, bytes }));
const a = await put('Tick Mark.json', lottie);
out.attach = { ok: a.ok, id: a.file?.id, kind: a.file?.kind,
  holder: a.file?.rights.holder, licence: a.file?.rights.licence,
  sha: a.file?.sha256.length, refused: (await put('x.txt', junk)).ok };
await put('My Bird.riv', rive);
await put('Cube.glb', glb);
await put('Promo Clip.mp4', clip);
await put('Tick Mark.json', lottie);
const files = filesOfOrder(base, 'c', 'o1');
out.files = { ids: Object.keys(files).sort(), once: Object.keys(files)
  .filter((k) => k === 'tick-mark').length,
  there: Object.values(files).every((f) => fs.existsSync(f.path)),
  other: Object.keys(filesOfOrder(base, 'c', 'o2')).length,
  text: filesText(files).split('\n').length - 2,
  none: filesText({}) };

const geo = { family: 'type-in-motion', component: 'headline', props: {
  text: { text: 'Dubai', lang: 'en' }, size: 96, y: 0.4 } };
const q = (m, f = files) => motionRefusal({ ...geo, ...m }, f);
out.refusals = {
  lottieOk: await q({ lottie: { file: 'tick-mark' } }),
  lottieGhost: await q({ lottie: { file: 'ghost' } }),
  lottieWrongKind: await q({ lottie: { file: 'my-bird' } }),
  lottieBoth: await q({ lottie: { file: 'tick-mark', make: 'tick' } }),
  lottieNoFiles: await q({ lottie: { file: 'tick-mark' } }, {}),
  makeStill: await q({ lottie: { make: 'tick' } }),
  riveOk: await q({ rive: { file: 'my-bird' } }),
  riveWrongKind: await q({ rive: { file: 'tick-mark' } }),
  riveSample: await q({ rive: { file: 'birb' } }),
  riveGhost: await q({ rive: { file: 'ghost' } }),
  glbOk: await q({ component: 'scene-3d', family: 'made', props: {
    subject: 'file', file: 'cube' } }),
  glbGhost: await q({ component: 'scene-3d', family: 'made', props: {
    subject: 'file', file: 'ghost' } }),
  glbNoName: await q({ component: 'scene-3d', family: 'made', props: {
    subject: 'file' } }),
  glbWrongKind: await q({ component: 'scene-3d', family: 'made', props: {
    subject: 'file', file: 'tick-mark' } }),
};

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'files-run-'));
const run = async (id, m) => {
  const r = await renderMotion({ motion: m, plate: standInPng(64), id,
    dir, files });
  return { ok: r.ok, message: r.message, mp4: fs.existsSync(path.join(
    dir, `${id}.mp4`)), frames: r.measures?.framesWritten };
};
const jobs = { lottie: ['l', { ...geo, lottie: { file: 'tick-mark' } }],
  // the bird's art is light: it sits under the words, not behind them
  rive: ['r', { ...geo, rive: { file: 'my-bird', at: { y: 0.75 },
    inputs: { dance: true } } }],
  glb: ['g', { family: 'made', component: 'scene-3d',
    props: { subject: 'file', file: 'cube', flight: 'orbit' } }],
  ghost: ['x', { ...geo, lottie: { file: 'ghost' } }] };
const done = await Promise.all(Object.values(jobs).map((j) => run(...j)));
out.renders = Object.fromEntries(Object.keys(jobs).map((k, i) => [k,
  done[i]]));
console.log(JSON.stringify(out));
