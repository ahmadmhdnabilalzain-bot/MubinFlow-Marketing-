// The website motion step (LEDGER 5bb): film through the film road, 3D
// made in advance through Blender, only where chosen, never else;
// compressed for desktop and phone with a still; made once per site. No paid
// call.
import { test } from 'node:test';
import { docsDir } from './lib/card-record.mjs';
import { reviewOf } from './lib/picture-judge.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { holdsOf } from './lib/film-holds.mjs';
import { fileApproval } from './lib/social-script-approval.mjs';
import { register } from 'tsx/esm/api';
import { motionMaker } from './lib/website-motion-maker.mjs';
import { madeMedia } from './lib/rich-media-record.mjs';
import { LIMITS } from './lib/site-optimise.mjs';
import { recordFile } from './lib/motion-model.mjs';
import { createHash } from 'node:crypto';
import { makersFor, motionJoined } from './lib/website-makers.mjs';
import { main } from './visual-flow.mjs';
import { stateOf } from './lib/website-state.mjs';

register();
/** The maker with the loop open and the stub as its draft seat. */
const maker = (deps) => motionMaker({ loop: config(false),
  // a stand-in renderer brings its own clean: no Blender is asked for
  ...(deps.motionRender ? { blenderClean: () => {} } : {}), ...deps,
  ...(deps.ask ? { ask: stepAsk(deps.ask) } : {}) });
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'motion-'));
const ff = (args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args]);
const design = (kind) => ({ artifact: 'website-design', kind: 'make',
  design: 'c1', richMedia: { routes: [{ kind, why: 'it shows the work' }],
  references: ['https://example.com/'] } });
/** A model's record as the road files it (motion-model.mjs). */
const recorded = (file) => fs.writeFileSync(recordFile(file),
  JSON.stringify({ madeBy: 'gateway-picture+image-to-3d+blender-clean',
    source: 's', model: 'm', prompt: 'p', licence: { route: 'fal' },
    sha256: createHash('sha256').update(fs.readFileSync(file))
      .digest('hex') }));
/** A model the approved path made for the order (made 3D needs one). */
const modelled = () => {
  const glb = path.join(temp(), 'model.glb');
  fs.writeFileSync(glb, 'glb');
  recorded(glb);
  return { artifact: 'model-3d', kind: 'make', files: [glb],
    madeBy: 'gateway-picture+image-to-3d+blender-clean' };
};
const orderOf = (kind) => ({ job: 'INT-motion', motion: { motion: kind },
  records: [design(kind), ...(kind === 'made-3d' ? [modelled()] : [])] });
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
  const r = await maker({ motionFilm: film })(ctxOf(order));
  assert.equal(r.ok ?? true, true, r.message);
  const [rec] = r.records;
  assert.equal(rec.artifact, 'website-motion');
  assert.equal(rec.costUsd, 0.5);
  checkMade(order, rec);
});

const spec = { version: 1, name: 'site', canvas: { width: 640, height: 360 },
  samples: 4, floor: { color: '#d8d8d8' }, lights: 'studio',
  objects: [{ id: 'box', model: 'm1', grounded: true }],
  camera: { views: [{ type: 'orbit', count: 3, elevationDeg: 20 }] } };
const writer = async () => ({ text: JSON.stringify(spec), costUsd: 0.02 });
const asked = [];
let edge = false;
const fakeRender = async (s, out) => {
  asked.push(s);
  fs.mkdirSync(out, { recursive: true });
  const { width, height } = s.canvas;
  const size = `${width / 10}x${height / 10}`;
  const n = s.camera.views[0].count;
  // a box on the ground; with `edge`, something also reaches the side
  ff(['-f', 'lavfi', '-i', `color=c=0x101010:size=${size}:rate=1:duration=${n}`,
    '-vf', 'drawbox=x=iw/3:y=ih/3:w=iw/3:h=ih/3:color=white:t=fill'
      + (edge ? ',drawbox=x=0:y=ih/2:w=iw/4:h=4:color=white:t=fill' : ''),
    path.join(out, 'f%d.png')]);
  return { manifest: { frames: Array.from({ length: n }, (_, i) => ({
    files: { beauty: `f${i + 1}.png` } })) } };
};

test('made-3d: the scene is rendered and named as the source', async () => {
  const order = orderOf('made-3d');
  asked.length = 0;
  const r = await maker({ ask: writer, motionRender: fakeRender })(
    ctxOf(order));
  const [rec] = r.records ?? [];
  assert.ok(rec, r.message);
  const used = JSON.parse(fs.readFileSync(path.resolve(rec.renderedFrom),
    'utf8'));
  assert.deepEqual(used.objects, [{ ...spec.objects[0],
    model: order.records[1].files[0] }]);
  checkMade(order, rec);
  // a quick look first, then the desk set and the phone's own camera
  assert.deepEqual(asked.map((x) => [x.canvas.width, x.canvas.height,
    x.camera.views[0].count]), [[1280, 720, 24], [1920, 1080, 150],
    [450, 900, 60]]);
  assert.ok(asked[2].camera.fit > (asked[1].camera.fit ?? 1.25));
  assert.match(rec.quickLook, /quick-look\.mp4$/);
  // the floor only catches the shadow: the ground is one flat colour
  for (const x of asked) {
    assert.deepEqual(x.background, { transparent: true });
    assert.equal(x.floor.shadowCatcher, true);
  }
  assert.ok(!rec.files.includes(rec.quickLook));
  // the frame set the workspace door takes, counts declared
  const tar = rec.files.find((f) => f.endsWith('.frames.tar'));
  const names = execFileSync('tar', ['-tf', tar]).toString().trim()
    .split('\n');
  assert.equal(names.length, 1 + 150 + 60);
  assert.deepEqual(JSON.parse(execFileSync('tar', ['-xOf', tar,
    'set.json']).toString()), { source: rec.renderedFrom,
    counts: { desk: 150, phone: 60 } });
});

test('a set where something but the subject reaches the side', async () => {
  edge = true;
  asked.length = 0;
  const r = await maker({ ask: writer, motionRender: fakeRender })(
    ctxOf(orderOf('made-3d')));
  edge = false;
  assert.match(r.message, /f1\.png: an edge reaches the side of the frame/);
  assert.equal(asked.length, 1);
});

test('a quick look that shows nothing stops the full render', async () => {
  const flat = async (s, out) => {
    const got = await fakeRender(s, out);
    for (const f of got.manifest.frames) {
      ff(['-f', 'lavfi', '-i', 'color=c=gray:size=64x36', '-frames:v', '1',
        path.join(out, f.files.beauty)]);
    }
    return got;
  };
  asked.length = 0;
  const r = await maker({ ask: writer, motionRender: flat })(
    ctxOf(orderOf('made-3d')));
  assert.match(r.message, /quick look shows nothing/);
  assert.equal(asked.length, 1);
});

const bpy = [process.env.MUBINFLOW_BPY_PYTHON, path.join(os.homedir(),
  '.cache/mubinflow-bpy/bin/python')].some((p) => p && fs.existsSync(p));

test('made-3d: a real CPU Blender render', { skip: !bpy && 'no bpy' },
  async () => {
    const order = orderOf('made-3d');
    // a real mesh: the renderer reads it
    fs.writeFileSync(order.records[1].files[0].replace(/glb$/, 'obj'),
      'v 0 0 0\nv 0.1 0 0\nv 0 0.1 0\nv 0 0 0.1\nf 1 2 3\nf 1 2 4\n'
      + 'f 1 3 4\nf 2 3 4\n');
    order.records[1].files = [order.records[1].files[0]
      .replace(/glb$/, 'obj')];
    recorded(order.records[1].files[0]);
    // small sizes: the real sizes take over an hour of CPU; not tiny,
    // or a soft shadow steps as hard as an edge between two pixels
    const small = (width, height, count) => ({ width, height, count });
    const r = await maker({ ask: writer, motionSizes: {
      quick: small(480, 270, 2), desk: small(480, 270, 3),
      phone: { ...small(225, 450, 2), fit: 2 } } })(ctxOf(order));
    assert.ok(r.records, r.message);
    checkMade(order, r.records[0]);
  });

test('the film port asks the writer and uses the film road', async () => {
  const png = path.join(temp(), 'plate.png');
  ff(['-f', 'lavfi', '-i', 'color=c=blue:size=640x360', '-frames:v', '1',
    png]);
  const order = { ...orderOf('film'), signed: ['website-visuals'],
    records: [design('film'), {
    artifact: 'website-visuals', kind: 'make', files: [png] }] };
  const asked = { size: '720p', shots: [{ scene: 'a shelf', seconds: 4,
    hold: { name: 'end card', seconds: 2 } }] };
  let paid = 0;
  let written = 0;
  const road = async ({ w, dir, id, approved }) => {
    assert.deepEqual(w.film, asked);
    assert.equal(approved, true);
    paid += 1;
    await film({ dir }).then((f) => fs.renameSync(f.file,
      path.join(dir, `${id}.mp4`)));
    return { spendUsd: 0.7, holds: holdsOf(w.film, [4]) };
  };
  const film4 = maker({ filmRoad: road, filmPorts: async () => ({}),
    ask: async () => { written += 1; return { text: JSON.stringify(asked),
      costUsd: 0.1 }; } });
  const ctx = ctxOf(order);
  // nothing is paid before the client approves the film's script (4xa)
  const early = await film4(ctx);
  assert.match(early.message, /before its script is approved/);
  assert.equal(paid, 0);
  const dir = path.join(path.dirname(ctx.file), 'motion');
  fileApproval(dir, 'INT-motion-hero', { kind: 'reel', film: asked });
  const r = await film4(ctx);
  assert.ok(r.records, r.message);
  // the approved script is the one filmed: not written a second time
  assert.equal(written, 1);
  assert.deepEqual(r.records[0].holds,
    [{ from: 2, to: 4, name: 'end card' }]);
  assert.ok(Math.abs(r.records[0].costUsd - 0.8) < 1e-9);
});

test('the judge gets a film as its note, never as frames (4ox)', async () => {
  const dir = temp();
  const { file } = await film({ dir });
  const order = orderOf('made-3d');
  const card = path.join(dir, 'order.json');
  fs.mkdirSync(docsDir(card), { recursive: true });
  const noted = [];
  let sent;
  const tar = path.join(dir, 'a.frames.tar');
  fs.writeFileSync(tar, 'set');
  await reviewOf(order, 'website-motion', { files: [file, tar] }, card, {
    jobNumber: 'J-1', deps: { jobsRoot: dir,
      describe: async (f, o) => noted.push([f, o.root]),
      ask: async (q) => { sent = q;
        return { text: 'VERDICT: approved', model: q.model, costUsd: 0 }; } },
  });
  assert.deepEqual(noted, [[file, docsDir(card)]]);
  assert.equal(sent.notesRoot, docsDir(card));
  assert.match(sent.task, /jumps, changes shape/);
  assert.deepEqual(sent.files.map((f) => f.name), [path.basename(file)]);
  assert.ok(sent.files[0].bytes.equals(fs.readFileSync(file)));
});

test('a scene that names a file is refused', async () => {
  const bad = { ...spec, objects: [{ id: 'x', model: '/etc/a.glb' }] };
  const r = await maker({ motionRender: fakeRender, ask: async () => (
    { text: JSON.stringify(bad) }) })(ctxOf(orderOf('made-3d')));
  assert.match(r.message, /names a file/);
});

test('no render machine and no matching route are refused', async () => {
  const none = await maker({ ask: writer, motionRender: null,
    findBpy: () => undefined })(ctxOf(orderOf('made-3d')));
  // it waits for a host that can render, and the lead is told: never a
  // failure, and the client is not the one waited for
  assert.equal(none.code, 'not-connected');
  assert.match(none.message, /no Blender/);
  const { waitedFor } = await import(
    '../packages/worker-service/src/order-waiting.ts');
  assert.equal(waitedFor({ step: 'website-motion' }, none.message).who,
    'team');
  const other = await maker({ motionFilm: film })(ctxOf({
    ...orderOf('film'), records: [design('live-3d')] }));
  assert.match(other.message, /design names no film/);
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
