// The dry run of a website order that chose "3D made in advance": the
// paid services are stood in at the network (queue.fal.run), everything
// else is the real road. For the test and the recorded proof. The sector
// guides are the testkit's stand-ins.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { gatedCommand, jobDir, writeCap } from './usage.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { barAnswer, withSector } from './sector-bar-testkit.mjs';
import { emptyReview } from './gen-loop-testkit.mjs';
import { motionMaker } from './website-motion-maker.mjs';

register();
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'made3d-'));

export const findBpy = () => [process.env.MUBINFLOW_BPY_PYTHON,
  path.join(os.homedir(), '.cache/mubinflow-bpy/bin/python')]
  .find((p) => p && fs.existsSync(p));

export function orderCtx() {
  const file = path.join(temp(), 'order.json');
  const order = withSector({ job: 'INT-made3d',
    motion: { motion: 'made-3d' }, signed: ['website-concept'],
    records: [{ artifact: 'website-design', kind: 'make', design: 'c1',
      richMedia: { routes: [{ kind: 'made-3d', why: 'it shows the work' }],
        references: ['https://example.com/'] } }] });
  fs.writeFileSync(file, JSON.stringify(order));
  return { order, file, jobNumber: 'INT-made3d', step: 'website-motion' };
}

/** A small mesh off the ground, as a model service would answer. */
function meshGlb(python) {
  const out = path.join(temp(), 'mesh.glb');
  execFileSync(python, ['-I', '-c', 'import bpy,sys\n'
    + 'bpy.ops.wm.read_factory_settings(use_empty=True)\n'
    + 'bpy.ops.mesh.primitive_monkey_add(location=(0,0,3))\n'
    + 'bpy.ops.export_scene.gltf(filepath=sys.argv[1])\n', out],
  { stdio: 'ignore' });
  return fs.readFileSync(out);
}

const small = (width, height, count) => ({ width, height, count });
/** The frame set's own sizes and counts (frame-set.ts), as the build
 * check reads them; only the quick look is small. Stand-in frames are flat,
 * so they stay cheap. */
const SIZED = { quick: small(480, 270, 2), desk: small(1920, 1080, 120),
  phone: { ...small(450, 900, 60), fit: 2 } };

/** A render stood in: a box clear of the frame's edges on a dark
 * ground, reported as scene-kit reports frames. */
export async function fakeRender(spec, out) {
  fs.mkdirSync(out, { recursive: true });
  const { width, height } = spec.canvas;
  const n = spec.camera.views[0].count;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    `color=c=0x101010:size=${width}x${height}:rate=1:duration=${n}`,
    '-vf', 'drawbox=x=iw/3:y=ih/3:w=iw/3:h=ih/3:color=white:t=fill',
    path.join(out, 'f%d.png')]);
  return { manifest: { frames: Array.from({ length: n }, (_, i) => ({
    files: { beauty: `f${i + 1}.png` } })) } };
}

/** queue.fal.run and its file store, answering without a paid call. */
function falStandIn(glb, calls) {
  const json = (v) => new Response(JSON.stringify(v),
    { headers: { 'content-type': 'application/json' } });
  return async (url, init = {}) => {
    const u = String(url);
    if (init.method === 'POST') calls.push(u);
    if (u.startsWith('https://files/')) return new Response(glb);
    const mesh = /hunyuan/.test(u);
    if (init.method === 'POST') {
      return json({ request_id: `r${calls.length}`,
        status_url: `${u}/status`, response_url: `${u}/result` });
    }
    if (u.endsWith('/status')) return json({ status: 'COMPLETED' });
    return json(mesh ? { model_glb: { url: 'https://files/m.glb' } }
      : { images: [{ url: 'https://files/p.png' }], usage: {
        prompt_tokens: 50, completion_tokens: 1120 } });
  };
}

/** The motion step of that order. `deps` adds the seats and the gate. */
export async function dryRun(deps) {
  const ctx = orderCtx();
  const root = temp();
  fs.mkdirSync(jobDir(root, ctx.jobNumber), { recursive: true });
  writeCap(jobDir(root, ctx.jobNumber), 5);
  const calls = [];
  const python = findBpy();
  const scene = { version: 1, name: 'site', floor: { color: '#d8d8d8' },
    lights: 'studio', objects: [{ id: 'a', model: 'm1', grounded: true }],
    camera: { views: [{ type: 'orbit', count: 2, elevationDeg: 20 }] } };
  const loop = deps.ask;
  // the writer stands in behind the gate the real one goes through, so
  // a render can name the plan call that carried the pool (4tz)
  // the scene goes through the motion loop: a draft, then a review that
  // passes it; the model road's calls go behind the real gate
  const ofScene = (c) => (c.task.includes('Write one scene spec')
    ? (c.carried && /"adjustments"/.test(c.system ?? '') ? emptyReview(c)
      : { text: JSON.stringify(scene), costUsd: 0.02 }) : null);
  const ask = async (c) => (await ofScene(c)) ?? (gatedCommand({
    provider: 'anthropic', model: c.model, query: c.task,
      askStep: c.step, estimateUsd: 0.01 }, async (k) => {
      const said = await loop({ ...c, segments: [...String(c.carried)
        .matchAll(/## segment (\S+)/g)].map((m) => ({ id: m[1] })) });
      return { ...said, text: said.text + barAnswer(k), costUsd: 0.01,
        units: {} };
    }));
  const real = globalThis.fetch;
  const held = process.env.MF_SPEND_ROOT;
  // stand-in charges never go into the repository's spend ledger
  process.env.MF_SPEND_ROOT = temp();
  globalThis.fetch = falStandIn(python ? meshGlb(python) : Buffer.from('x'),
    calls);
  try {
    // the flow runs every step inside its order file; so does this
    const r = await withOrderFile(ctx.file, () => motionMaker({ ...deps,
      ask, jobsRoot: root, loop: deps.config, loopConfig: deps.config,
      motionSizes: SIZED })(ctx));
    // the built folder holds the step's three files
    const build = (made) => {
      const dir = temp();
      for (const f of made.records[0].files) {
        fs.copyFileSync(path.resolve(f), path.join(dir, path.basename(f)));
      }
      const [desk, phone, still] = made.records[0].files
        .map((f) => path.basename(f));
      fs.writeFileSync(path.join(dir, 'index.html'), `<video poster="${
        still}" preload="none" controls><source data-src="${phone}" media="`
        + `(max-width: 600px)"><source data-src="${desk}"></video>`
        + '<script>for (const s of document.querySelectorAll("source")) '
        + 's.src = s.dataset.src;</script>');
      return dir;
    };
    return { r, ctx, root, calls, build };
  } finally {
    globalThis.fetch = real;
    if (held === undefined) delete process.env.MF_SPEND_ROOT;
    else process.env.MF_SPEND_ROOT = held;
  }
}
