// The model of a website's "3D made in advance" (LEDGER 5bb, 4tl, 5ad):
// filed by the one road (photo-model.mjs: the picture, then image-to-3D),
// cleaned in Blender and checked, with a record beside the file. A model
// with no such record, changed since, or not tied to a paid mesh call on
// the job's usage record, is refused.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { finishProblems } from './asset-3d/glb-check.mjs';
import { makeModel3d, MESH, PICTURE } from './asset-3d/photo-model.mjs';
import { HELD_NOTE } from './gen-loop-ports.mjs';
import { jobDir, readUsage, spentUsd, withUsage }
  from './usage.mjs';
import { writeAtomic } from './atomic-write.mjs';

export const MODEL_PATH = 'gateway-picture+image-to-3d+blender-clean';
const CLEAN = new URL('./asset-3d/blender-clean.py', import.meta.url)
  .pathname;
const RIGHTS = new URL('../../org/asset-rights.json', import.meta.url);
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

export const recordFile = (glb) => glb.replace(/\.[^.]+$/, '.record.json');
const readJson = (f) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT' || e instanceof SyntaxError) return null;
    throw e;
  }
};

/** The record must name the mesh call the job paid for. */
function usageProblems(name, r, root) {
  if (!root) return [`${name}: no jobs root to read the usage record `
    + '(set MF_JOBS_ROOT)'];
  const dir = r.job ? jobDir(root, r.job) : null;
  const line = dir && readUsage(dir).find((l) => l.callId === r.call
    && l.model === MESH && l.job === r.job && l.outcome === 'ok');
  return line ? [] : [`${name}: its record names no mesh call on the job's `
    + 'usage record: hand-written, refused'];
}

/** Why a model file is not one the road filed; [] when it is. */
export function modelProblems(file, root = process.env.MF_JOBS_ROOT) {
  const name = path.basename(file);
  if (!fs.existsSync(file)) return [`${name} is not there`];
  const r = readJson(recordFile(file));
  if (!r) return [`${name} has no record beside it: unfiled, refused`];
  const out = [];
  if (r.madeBy !== MODEL_PATH) {
    out.push(`${name} was not made by ${MODEL_PATH}`);
  }
  if (r.sha256 !== sha(fs.readFileSync(file))) {
    out.push(`${name} is not the file its record names (checksum)`);
  }
  for (const k of ['source', 'model', 'prompt', 'licence']) {
    if (!r[k]) out.push(`${name}: its record names no ${k}`);
  }
  return [...out, ...usageProblems(name, r, root)];
}

/** The Blender clean (blender-clean.py): real size, on the ground. */
export function blenderClean(python) {
  return (src, dst) => JSON.parse(execFileSync(python, ['-I', CLEAN, '--',
    src, dst], { encoding: 'utf8' }).trim().split('\n').at(-1));
}

/** The paid half, kept as the raw mesh: a later run does not pay again. */
async function raw(o, at) {
  const kept = readJson(at.meta);
  if (kept && fs.existsSync(at.raw)) return kept;
  if (!o.root) throw new Error('no jobs root: set MF_JOBS_ROOT');
  const lines = () => readUsage(jobDir(o.root, o.job));
  const had = new Set(lines().map((l) => l.callId));
  // the two paid calls are this job's: metered, capped and on its record
  const got = await withUsage({ job: o.job, step: 'website-motion',
    role: 'generation-specialist', service: 'website', root: o.root,
    spend: o.spend }, () => makeModel3d(o.what, `${o.job}:model`, {
    ask: o.ask, service: 'website', call: o.deps.modelCall,
    get: o.deps.modelGet, config: o.deps.loopConfig, views: o.views,
    folder: { job: o.job, root: o.root },
    shelf: { dir: o.dir, take: true }, premake: o.deps.premake }));
  if (got.held) return { held: true };
  // the job's usage lines price every call, the writer's among them; a
  // mesh taken from file was paid for by an earlier run's call
  const paid = lines().filter((l) => !had.has(l.callId));
  const meta = { prompt: got.prompt, loop: got.record.job,
    call: lines().findLast((l) => l.model === MESH && l.outcome === 'ok')
      ?.callId, costUsd: spentUsd(paid) };
  fs.writeFileSync(at.raw, got.content);
  fs.writeFileSync(at.meta, JSON.stringify(meta, null, 1));
  return meta;
}

/** Files the model of an order in `dir`. { file, costUsd } or
 * { message }. `clean(src, dst)` is the Blender clean; `views` the renders
 * the mesh is judged from (motion-model-views.mjs). */
export async function fileModel({ clean, ...o }) {
  fs.mkdirSync(o.dir, { recursive: true });
  const file = path.join(o.dir, 'model.glb');
  if (!modelProblems(file, o.root).length) return { file, costUsd: 0 };
  const at = { raw: path.join(o.dir, 'raw.glb'),
    meta: path.join(o.dir, 'raw.json') };
  const made = await raw(o, at);
  if (made.held) return { message: `no model is filed: ${HELD_NOTE}` };
  const report = clean(at.raw, file);
  const glb = fs.readFileSync(file);
  const bad = finishProblems(glb, { tris: report.trisAfter });
  if (bad.length) return { message: `the model fails: ${bad.join('; ')}` };
  const rights = JSON.parse(fs.readFileSync(RIGHTS, 'utf8')).routes.fal;
  writeAtomic(recordFile(file), JSON.stringify({ version: 1,
    madeBy: MODEL_PATH, source: `a picture by ${PICTURE}, made 3D`,
    model: MESH, prompt: made.prompt, loop: made.loop, sha256: sha(glb),
    job: o.job, call: made.call,
    licence: { route: 'fal', ...rights }, costUsd: made.costUsd,
    at: new Date().toISOString() }, null, 1));
  return { file, costUsd: made.costUsd };
}
