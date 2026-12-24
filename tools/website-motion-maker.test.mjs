// The website motion step (LEDGER 5bb): film through the film road, 3D
// made in advance through Blender, only where chosen, never else;
// compressed for desktop and phone with a still; placed once, on the page
// the design names. No paid call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { seenFiles } from './lib/motion-frames.mjs';
import { motionMaker } from './lib/website-motion-maker.mjs';
import { madeMedia, planFromRecords } from './lib/rich-media-record.mjs';
import { LIMITS } from './lib/site-optimise.mjs';
import { makersFor, motionJoined } from './lib/website-makers.mjs';
import { main } from './visual-flow.mjs';
import { stateOf } from './lib/website-state.mjs';

register();
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'motion-'));
const ff = (args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args]);
const design = (kind, page) => ({ artifact: 'website-design', kind: 'make',
  design: 'c1', richMedia: { routes: [{ kind, why: 'it shows the work',
    ...(page ? { page } : {}) }],
  references: ['https://example.com/'] } });
const orderOf = (kind) => ({ job: 'INT-motion', motion: { motion: kind },
  records: [design(kind)] });
const ctxOf = (order) => {
  const file = path.join(temp(), 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  return { order, file, jobNumber: 'INT-motion', step: 'website-motion' };
};
const film = async ({ dir }) => {
  const out = path.join(dir, 'source.mp4');
  ff(['-f', 'lavfi', '-i', 'testsrc=size=1920x1080:rate=24:duration=2',
    '-pix_fmt', 'yuv420p', out]);
  return { file: out, costUsd: 0.5 };
};
const width = (f) => Number(execFileSync('ffprobe', ['-v', 'error',
  '-select_streams', 'v:0', '-show_entries', 'stream=width', '-of',
  'csv=p=0', f]).toString().trim());

function checkMade(order, rec) {
  const files = rec.files.map((f) => path.resolve(f));
  const [desk, phone, still] = files;
  assert.match(still, /still\.jpg$/);
  assert.ok(width(desk) <= 1280 && width(phone) <= 540);
  assert.ok(fs.statSync(desk).size <= LIMITS.film);
  assert.ok(fs.statSync(still).size <= LIMITS.picture);
  // the record's files are the compressed ones: the build matches them
  const made = madeMedia({ ...order, records: [...order.records, rec] });
  assert.equal(made.size, 3);
}

test('film: the film road\'s take is compressed and recorded', async () => {
  const order = orderOf('film');
  const r = await motionMaker({ motionFilm: film })(ctxOf(order));
  assert.equal(r.ok ?? true, true, r.message);
  const [rec] = r.records;
  assert.equal(rec.artifact, 'website-motion');
  assert.equal(rec.costUsd, 0.5);
  checkMade(order, rec);
});

const spec = { version: 1, name: 'site', canvas: { width: 640, height: 360 },
  samples: 4, floor: { color: '#d8d8d8' }, lights: 'studio',
  objects: [{ id: 'box', product: { kind: 'box', widthMm: 100,
    depthMm: 80, heightMm: 120 }, grounded: true }],
  camera: { views: [{ type: 'orbit', count: 3, elevationDeg: 20 }] } };
const writer = async () => ({ text: JSON.stringify(spec), costUsd: 0.02 });
const fakeRender = async (s, out) => {
  fs.mkdirSync(out, { recursive: true });
  ff(['-f', 'lavfi', '-i', 'testsrc=size=640x360:rate=1:duration=3',
    path.join(out, 'f%d.png')]);
  return { manifest: { frames: [1, 2, 3].map((n) => ({
    files: { beauty: `f${n}.png` } })) } };
};

test('made-3d: the scene is rendered and named as the source', async () => {
  const order = orderOf('made-3d');
  const r = await motionMaker({ ask: writer, motionRender: fakeRender })(
    ctxOf(order));
  const [rec] = r.records ?? [];
  assert.ok(rec, r.message);
  const used = JSON.parse(fs.readFileSync(path.resolve(rec.renderedFrom),
    'utf8'));
  assert.deepEqual(used.objects, spec.objects);
  assert.equal(used.camera.views[0].count, 24);
  checkMade(order, rec);
});

const bpy = [process.env.MUBINFLOW_BPY_PYTHON, path.join(os.homedir(),
  '.cache/mubinflow-bpy/bin/python')].some((p) => p && fs.existsSync(p));

test('made-3d: a real CPU Blender render', { skip: !bpy && 'no bpy' },
  async () => {
    const order = orderOf('made-3d');
    const r = await motionMaker({ ask: writer })(ctxOf(order));
    assert.ok(r.records, r.message);
    checkMade(order, r.records[0]);
  });

test('the film port asks the writer and uses the film road', async () => {
  const png = path.join(temp(), 'plate.png');
  ff(['-f', 'lavfi', '-i', 'color=c=blue:size=640x360', '-frames:v', '1',
    png]);
  const order = { ...orderOf('film'), records: [design('film'), {
    artifact: 'website-visuals', kind: 'make', files: [png] }] };
  const asked = { size: '720p', shots: [{ scene: 'a shelf', seconds: 4 }] };
  const road = async ({ w, dir, id, approved }) => {
    assert.deepEqual(w.film, asked);
    assert.equal(approved, true);
    await film({ dir }).then((f) => fs.renameSync(f.file,
      path.join(dir, `${id}.mp4`)));
    return { spendUsd: 0.7 };
  };
  const r = await motionMaker({ filmRoad: road, filmPorts: async () => ({}),
    ask: async () => ({ text: JSON.stringify(asked), costUsd: 0.1 }) })(
    ctxOf(order));
  assert.ok(r.records, r.message);
  assert.ok(Math.abs(r.records[0].costUsd - 0.8) < 1e-9);
});

test('the judge is shown frames of a film, not the film', async () => {
  const { file } = await film({ dir: temp() });
  const seen = seenFiles([file]);
  assert.equal(seen.length, 3);
  assert.ok(seen.every((f) => /\.jpg$/.test(f.name) && f.bytes.length));
});

test('a scene that names a file is refused', async () => {
  const bad = { ...spec, objects: [{ id: 'x', model: '/etc/a.glb' }] };
  const r = await motionMaker({ motionRender: fakeRender, ask: async () => (
    { text: JSON.stringify(bad) }) })(ctxOf(orderOf('made-3d')));
  assert.match(r.message, /names a file/);
});

test('no render machine and no matching route are refused', async () => {
  const none = await motionMaker({ ask: writer, motionRender: null,
    findBpy: () => undefined })(ctxOf(orderOf('made-3d')));
  assert.match(none.message, /no render machine/);
  const other = await motionMaker({ motionFilm: film })(ctxOf({
    ...orderOf('film'), records: [design('live-3d')] }));
  assert.match(other.message, /design names no film/);
});

test('the media stands once, on the page the design names', () => {
  const src = path.join(temp(), 'INT-hero.mp4');
  fs.writeFileSync(src, 'bytes');
  const order = { records: [design('film', 'work.html'), {
    artifact: 'website-motion', kind: 'make', files: [src] }] };
  const site = temp();
  fs.mkdirSync(path.join(site, 'assets'));
  fs.copyFileSync(src, path.join(site, 'assets/INT-hero.mp4'));
  const page = (f, has) => fs.writeFileSync(path.join(site, f), has
    ? '<video data-src="assets/INT-hero.mp4"></video>' : '<p>x</p>');
  page('index.html', false);
  page('work.html', true);
  assert.deepEqual(planFromRecords(order, site).problems, []);
  page('index.html', true);
  assert.match(planFromRecords(order, site).problems.join(),
    /index\.html.*only work\.html/);
  page('index.html', false);
  page('work.html', false);
  assert.match(planFromRecords(order, site).problems.join(),
    /work\.html does not show/);
});

test('a choice made after the design sends the order to design', () => {
  const file = path.join(temp(), 'order.json');
  const order = { job: 'INT-motion', ownSite: true, records: [
    design('live-3d')], signed: ['website-concept',
    'website-concept-pictures', 'website-visuals', 'website-design'],
  picks: [{ pick: 'c1' }] };
  fs.writeFileSync(file, JSON.stringify(order));
  const choice = path.join(path.dirname(file), 'choice.json');
  fs.writeFileSync(choice, JSON.stringify({ job: 'INT-motion',
    motion: 'film', by: { name: 'N', role: 'owner' },
    at: '2026-12-24T10:00:00Z' }));
  return main(['motion', file, choice]).then(() => {
    const now = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(now.motion?.motion, 'film');
    assert.ok(!now.signed.includes('website-design'));
    assert.equal(stateOf(now).step, 'website-design');
  });
});

test('the maker is joined only where motion is switched on', () => {
  assert.equal(motionJoined(makersFor({ live: true })), false);
  assert.equal(motionJoined(makersFor({ live: true, motionLive: true })),
    true);
});
