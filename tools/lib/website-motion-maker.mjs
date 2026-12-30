// The website motion step (LEDGER 5bb): what the client chose is made
// for this order, once. Film comes through the film road
// (social-genfilm.mjs); 3D made in advance through the Blender road
// (packages/scene-kit), only where the client chose it, never else.
// Either is compressed for desktop and phone under
// the speed step's weight, with a still for reduced motion, and recorded
// after compression, so the record holds the very files the site shows.
// 3D also leaves the frame set of a scroll sequence (website-frames.mjs).
// A live film costs money; nothing here runs without a joined writer.
import { wholeOutput } from './atomic-write.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { orderContext } from './order-context.mjs';
import { conceptOf } from './concept-of.mjs';
import { dirOf, uae } from './make-util.mjs';
import { motionAsk, motionSeat } from './motion-write.mjs';
import { conceptText, WRITER } from './preview-prompt.mjs';
import { designRich, folderDigest } from './rich-media-record.mjs';
import { AIMS, LIMITS } from './site-optimise.mjs';
import { measureRate } from './frame-measure.mjs';
import { blenderClean, fileModel } from './motion-model.mjs';
import { modelViews } from './motion-model-views.mjs';
import { approvedModels, safeScene, sceneTask }
  from './motion-scene.mjs';
import { motionOf } from './order-wiring.mjs';
import { chain, END_709 } from './rec709.mjs';
import { siteFilm } from './website-motion-film.mjs';
import { checkEdges, framesOf, packFrames, sceneFor, showsSomething,
  SIZES, thinned }
  from './website-frames.mjs';
import { SONNET }
  from './claude-pair.mjs';

const kit = () => import(new URL(
  '../../packages/scene-kit/src/render/index.ts', import.meta.url).href);
const ff = (args) => wholeOutput(args, (a) => execFileSync('ffmpeg',
  ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'ignore', 'pipe'] }));
const stop = (message) => ({ ok: false, code: 'failed', message });

/** Encodes until the file is under `aim`; `tries` are qualities from
 * best to smallest. The smallest stands when none meets the aim. */
function under(out, aim, tries, encode) {
  for (const q of tries) {
    encode(q);
    if (fs.statSync(out).size <= aim) break;
  }
  return out;
}

/** [desktop, phone, still] beside each other in `dir`. */
export function compressed(source, dir, name, upright = source) {
  const at = (end) => path.join(dir, `${name}${end}`);
  const clip = (from, out, width, tries) => under(out, AIMS.film, tries,
    (crf) => ff(['-i', from, '-vf',
      chain(`scale='min(${width},iw)':-2`, END_709), '-c:v', 'libx264',
      '-crf', String(crf), '-pix_fmt', 'yuv420p', '-an',
      '-movflags', '+faststart', out]));
  const desk = clip(source, at('.mp4'), 1280, [26, 30, 36, 42]);
  const phone = clip(upright, at('-phone.mp4'), 540, [30, 36, 42]);
  const still = under(at('-still.jpg'), LIMITS.picture, [4, 8, 14, 22, 31],
    (q) => ff(['-i', desk, '-frames:v', '1', '-q:v', String(q),
      at('-still.jpg')]));
  return [desk, phone, still];
}

/** Frames joined to one clip, `each` seconds a frame. */
function joined(frames, out, each) {
  const list = path.join(out, 'frames.txt');
  fs.writeFileSync(list, frames.map((f) =>
    `file '${f}'\nduration ${each}\n`).join(''));
  const clip = path.join(out, 'source.mp4');
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-vf',
    chain('fps=24,pad=ceil(iw/2)*2:ceil(ih/2)*2', END_709),
    '-pix_fmt', 'yuv420p', clip]);
  return clip;
}

/** The order's models; with none yet, the one road files one (5ad). */
export async function modelsFor(ctx, deps, k, python) {
  const have = approvedModels(ctx.order, [], deps.jobsRoot);
  if (have.length) return { models: have, costUsd: 0 };
  const clean = deps.blenderClean ?? blenderClean(python);
  const views = modelViews({ clean, dir: path.join(k.dir, 'model', 'judge'),
    render: deps.motionRender ?? (await kit()).renderScene,
    ...(deps.motionSizes ? { size: deps.motionSizes.quick } : {}) });
  const filed = await fileModel({ views, what: conceptText(k.concept),
    ask: k.seat,
    dir: path.join(k.dir, 'model'), job: ctx.jobNumber, deps,
    root: deps.jobsRoot ?? process.env.MF_JOBS_ROOT, spend: ctx.order.spend,
    clean });
  if (filed.message) return filed;
  return { models: approvedModels(ctx.order, [filed.file], deps.jobsRoot),
    costUsd: filed.costUsd };
}

/** A file of the job put among the client's own; its reference. */
async function upload(files, client, file, extension) {
  const got = await files.put(client, { purpose: 'media', extension,
    bytes: fs.readFileSync(file) });
  if (!got.ok) throw new Error(`the client's files: ${got.message}`);
  return got.ref;
}

const STILL_NAME = 'product-turning-still.webp';

/** The set as a site holds it, for the build to copy: the same files the
 * workspace door makes of the tar. */
async function unpacked(tar, dir, shape) {
  const door = await import(new URL(
    '../../packages/site-workspace/src/frame-set.ts', import.meta.url).href);
  const { files } = await door.frameFiles(fs.readFileSync(tar),
    shape ?? door.FRAME_SHAPE);
  fs.rmSync(dir, { recursive: true, force: true });
  for (const f of files) {
    const to = path.join(dir, f.path);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, f.data);
  }
  // a page's picture needs a name that says what it shows
  const still = path.join(dir, '..', STILL_NAME);
  fs.copyFileSync(path.join(dir, 'still/desk-0.webp'), still);
  return { dir: path.relative(process.cwd(), dir),
    digest: folderDigest(dir), still: path.relative(process.cwd(), still) };
}

/** The quick look, then the desk set and the phone set, and the films
 * and the tar made from them. */
async function allSets(spec, deps, k) {
  const render = deps.motionRender ?? (await kit()).renderScene;
  const size = { ...SIZES, ...deps.motionSizes };
  const at = (n) => path.join(k.dir, n);
  const set = async (name) => {
    const scene = sceneFor(spec, size[name]);
    return framesOf(render, scene, at(name));
  };
  const quick = await set('quick');
  if (!await showsSomething(quick)) {
    return { message: 'the quick look shows nothing: no full render' };
  }
  await checkEdges(quick);
  const look = at(`${k.id}-quick-look.mp4`);
  fs.copyFileSync(joined(quick, at('quick'), 0.125), look);
  const from = Date.now();
  const desk = await set('desk');
  const deskRender = { frames: desk.length,
    seconds: Math.round((Date.now() - from) / 1000) };
  const phone = await set('phone');
  await checkEdges([...desk, ...phone]);
  const renderedFrom = path.relative(process.cwd(), at('desk/scene.json'));
  const source = joined(desk, at('desk'), 1 / 24);
  const upright = joined(phone, at('phone'), 1 / 24);
  for (const film of [source, upright]) {
    const v = await measureRate('cinematic', film);
    if (!v.ok) {
      return { message: `the made film is outside the frame rate: ${v.faults
        .join('; ')}` };
    }
  }
  const scene = deps.clientFiles
    ? await upload(deps.clientFiles, k.client, at('desk/scene.json'), 'json')
    : renderedFrom;
  const packed = await packFrames({ desk,
    phone: thinned(phone, 60), source: scene,
    out: at(`${k.id}-site.frames.tar`) });
  const client = deps.clientFiles && { source: scene,
    tar: await upload(deps.clientFiles, k.client, packed, 'tar') };
  const frameSet = await unpacked(packed, at('seq'), deps.frameShape);
  return { renderedFrom, deskRender, frameSet,
    ...(client ? { clientFiles: client } : {}),
    quickLook: path.relative(process.cwd(), look),
    source, upright,
    frames: packed };
}

/** A test's render and clean stand in for Blender. */
const stands = (deps) => Boolean(deps.motionRender && deps.blenderClean);
const bpyOf = async (deps) =>
  (deps.findBpy ?? (await kit()).findBpyPython)();

/** True where 3D made in advance can be rendered: Blender (bpy) is
 * found on this host (it renders and cleans the models). */
export const canRender = async (deps = {}) => stands(deps)
  || Boolean(await bpyOf(deps));

/** 3D made in advance: the writer's scene, rendered here on the CPU. */
async function rendered(ctx, deps, k) {
  const python = !stands(deps) && await bpyOf(deps);
  const filed = await modelsFor(ctx, deps, k, python);
  if (filed.message) return filed;
  const { models } = filed;
  const said = await k.ask({ work: 'website-motion',
    step: 'draft', model: SONNET,
    task: `${sceneTask(k.concept, models)}\n\n${orderContext(ctx.order)}`,
    files: [], actions: ['motion-script'] });
  const told = JSON.parse(/\{[\s\S]*\}/.exec(said.text ?? '')?.[0] ?? 'null');
  if (!told) return { message: 'the scene writer answered no JSON' };
  const made = await allSets(safeScene(told, models), deps, k);
  return made.message ? made
    : { ...made, costUsd: (said.costUsd ?? 0) + filed.costUsd };
}

async function filmed(ctx, deps, k) {
  const make = deps.motionFilm ?? siteFilm(deps);
  const got = await make({ ...k, order: ctx.order, jobNumber: ctx.jobNumber,
    file: ctx.file });
  return got.refusal ? { message: got.refusal, waits: got.waits }
    : { source: got.file, costUsd: got.costUsd ?? 0, holds: got.holds };
}

/** The maker of `website-motion`, as runBound calls it. */
export function motionMaker(deps = {}) {
  return async (ctx) => {
    const kind = motionOf(ctx.order);
    const route = designRich(ctx.order)?.routes
      ?.find((r) => r.kind === kind);
    if (!route || kind === 'live-3d') {
      return stop(`website-motion: the design names no ${kind}: the order `
        + 'goes back to the design');
    }
    // asked before anything is paid; the step waits, never fails, so the
    // lead is told and the client is not the one waited for
    if (kind === 'made-3d' && !await canRender(deps)) {
      return { ok: false, code: 'not-connected', message: 'website-motion: '
        + 'made 3D waits for a host that can render it: no Blender (bpy) '
        + 'was found here' };
    }
    const started = Date.now();
    const concept = conceptOf(ctx.order, deps.read);
    const dir = path.join(dirOf(ctx.file), 'motion');
    fs.mkdirSync(dir, { recursive: true });
    const ask = motionAsk(ctx, deps);
    // the model road runs its own loop: it takes the seat, not motionAsk
    const seat = motionSeat(ctx, deps);
    const k = { ask, seat, concept: concept ?? { id: 'none', centralIdea: '' },
      dir, client: ctx.order.client,
      id: `${ctx.jobNumber}-hero` };
    try {
      const made = kind === 'film' ? await filmed(ctx, deps, k)
        : await rendered(ctx, deps, k);
      const said = `website-motion: ${made.message}`;
      // the client's answer is waited for: nothing failed, nothing filed
      if (made.waits) return { waits: true, message: said };
      if (made.message) return stop(said);
      made.design = concept?.id;
      return { records: [record(ctx, made, started,
        [...compressed(made.source, dir, `${k.id}-site`, made.upright),
          ...made.frames ? [made.frames] : []])], cost: made.costUsd };
    } catch (e) {
      return stop(`website-motion: ${e.message}`);
    }
  };
}

function record(ctx, made, started, files) {
  return { artifact: 'website-motion', role: WRITER, kind: 'make',
    design: made.design,
    model: made.renderedFrom ? 'blender' : 'film', round: 1,
    ...(made.renderedFrom ? { renderedFrom: made.renderedFrom,
      quickLook: made.quickLook,
      deskRender: made.deskRender } : {}),
    ...(made.frameSet ? { frameSet: made.frameSet } : {}),
    ...(made.clientFiles ? { clientFiles: made.clientFiles } : {}),
    ...(made.holds?.length ? { holds: made.holds } : {}),
    files: files.map((f) => path.relative(process.cwd(), f)), findings: 0,
    points: [], talks: [], returns: 0, decidedBy: null, done: true,
    started: uae(started), finished: uae(Date.now()),
    costUsd: made.costUsd, orderFileVersion: ctx.order.orderVersion ?? 1 };
}
