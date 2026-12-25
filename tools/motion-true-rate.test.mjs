// 3D made in advance and shown as a film holds 24 true frames a second,
// on the desk and the phone; the scroll set keeps its own 60 frames.
// Real ffmpeg and the real frame-rate measure; the render is a stand-in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { measureRate } from './lib/frame-measure.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { fileTestModel } from './lib/motion-model-testfile.mjs';
import { motionMaker } from './lib/website-motion-maker.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'true-rate-'));
const ff = (args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args]);

// the stand-in renderer's frames are a fifth of the real size
const SHAPE = { desk: { min: 120, max: 150, width: 384, height: 216,
  maxBytes: 8_000_000, small: { width: 144, height: 81 } },
phone: { min: 60, max: 60, width: 90, height: 180, maxBytes: 2_500_000 } };

/** A box that moves (or, with `still`, stands) in each frame asked. */
const render = (still) => async (s, out) => {
  fs.mkdirSync(out, { recursive: true });
  const n = s.camera.views[0].count;
  const { width: w, height: h } = s.canvas;
  const size = `${w / 5}x${h / 5}`;
  // the box steps each frame; with `still`, it stops after two seconds
  const move = still ? 'if(lt(n\\,48)\\,mod(n\\,10)\\,9)*2'
    : 'mod(n\\,10)*2';
  ff(['-f', 'lavfi', '-i', `color=c=0x101010:size=${size}:rate=24`, '-f',
    'lavfi', '-i', `color=c=white:size=24x24:rate=24`,
    '-filter_complex', `overlay=x=W/4+${move}:y=H/3`,
    '-frames:v', String(n), path.join(out, 'f%d.png')]);
  return { manifest: { frames: Array.from({ length: n }, (_, i) => ({
    files: { beauty: `f${i + 1}.png` } })) } };
};

function make(still) {
  const glb = path.join(temp(), 'm.glb');
  fs.writeFileSync(glb, 'glb');
  fileTestModel(glb);
  const order = { motion: { motion: 'made-3d' }, records: [
    { artifact: 'website-design', kind: 'make', richMedia: {
      routes: [{ kind: 'made-3d', why: 'w' }] } },
    { artifact: 'model-3d', kind: 'make', files: [glb],
      madeBy: 'gateway-picture+image-to-3d+blender-clean' }] };
  const file = path.join(temp(), 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const scene = { objects: [{ id: 'a', model: 'm1' }], camera: {} };
  return motionMaker({ loop: config(false), motionRender: render(still),
    blenderClean: () => {}, frameShape: SHAPE,
    ask: stepAsk(async () => ({ text: JSON.stringify(scene) })) })(
    { order, file, jobNumber: 'INT-rate' });
}

test('both films are 24 true frames; the scroll set keeps 60', async () => {
  const r = await make(false);
  const [rec] = r.records ?? [];
  assert.ok(rec, r.message);
  assert.equal(rec.deskRender.frames, 150);
  const [desk, phone] = rec.files;
  for (const f of [desk, phone]) {
    const v = await measureRate('cinematic', f);
    assert.equal(v.ok, true, `${f}: ${v.faults.join('; ')}`);
    assert.ok(v.slowestNewFps > 23, `${f}: ${v.slowestNewFps}`);
  }
  const tar = rec.files.find((f) => f.endsWith('.tar'));
  assert.deepEqual(JSON.parse(execFileSync('tar', ['-xOf', tar,
    'set.json']).toString()).counts, { desk: 150, phone: 60 });
});

test('a made film that freezes is refused', async () => {
  const r = await make(true);
  assert.match(r.message, /outside the frame rate: .*freeze/);
});
