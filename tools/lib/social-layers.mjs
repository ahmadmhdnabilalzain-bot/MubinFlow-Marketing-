// The layers a reel or a story asks for that must be MADE before the
// film is rendered (LEDGER 4vy, capability reach): a liquid clip of the
// order's own, a lit 3D shot, a clip of the plate with the camera moving
// over it and the tracker's follow of one point of it. Each is a
// component of the studio catalogue (family `made`); the writer names
// the component and its props, this file makes the frames the component
// plays and says, in words, why it could not. The rig of a character
// needs no making: puppet-figure builds its own. Run under tsx.
import { CLASSES } from './frame-rate.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gatedFetch } from './usage.mjs';
import { pickFile } from './social-motion-files.mjs';

const pkg = (f) => new URL(`../../packages/${f}`, import.meta.url).href;
const FPS = CLASSES.animation.deliver;
/** Made layers are small: the studio scales a layer to the frame. */
const SIZE = { width: 540, height: 960 };
const OPEN_FONTS = 'https://raw.githubusercontent.com/notofonts/'
  + 'notofonts.github.io/main/fonts';
const FONT_URLS = {
  'noto-sans-bold.ttf': `${OPEN_FONTS}/NotoSans/hinted/ttf/`
    + 'NotoSans-Bold.ttf',
  'noto-naskh-arabic-bold.ttf': `${OPEN_FONTS}/NotoNaskhArabic/hinted/ttf/`
    + 'NotoNaskhArabic-Bold.ttf' };
/** How the camera drifts over the plate while a point is tracked: the
 * push gives 12 % of overscan each side, so the drift never shows an
 * edge. */
const DRIFT = { left: { driftX: -120, driftY: 0, push: 1.25 },
  right: { driftX: 120, driftY: 0, push: 1.25 },
  up: { driftX: 0, driftY: -200, push: 1.25 },
  down: { driftX: 0, driftY: 200, push: 1.25 },
  push: { driftX: 0, driftY: 0, push: 1.25 } };

/** Components whose frames are made before the film. */
export const MADE = new Set(['liquid-flow', 'scene-3d', 'pinned-label']);
export const isMade = (motion) => MADE.has(motion?.component);

/** What a made component's sources look like before they exist, so the
 * studio can refuse its props in words with nothing made yet. */
export function stubLayers(motion) {
  const c = motion?.component;
  if (c === 'pinned-label') {
    return { sources: [{ id: 'footage', kind: 'footage',
      path: '../assets/check/footage.mp4' }], under: 'footage' };
  }
  if (c === 'liquid-flow') {
    return { sources: [{ id: 'layer', kind: 'footage',
      path: '../assets/check/footage.mp4' }] };
  }
  return c === 'scene-3d'
    ? { sources: [{ id: 'layer', kind: 'sequence',
      path: '../assets/check/%05d.jpg', fps: FPS }] } : undefined;
}

const fail = (message) => ({ ok: false, message });
const sources = (list, extra = {}) => ({ ok: true, made: { sources: list,
  ...extra } });

/** Liquid is never drawn by code (5bc, 5bd): the layer is the order's
 * own clip (supplied, a Blender render or a generated plate). */
function liquid(motion, work, files) {
  const got = pickFile(files, motion.props.file, 'clip', 'liquid-flow');
  if (got.why) return fail(got.why);
  const { seconds } = got.file.facts;
  if (seconds < 5) {
    return fail(`liquid-flow: the clip is ${seconds} s and the layer is 5 s; `
      + 'a frame is never held or repeated, so give a longer clip');
  }
  // the studio reads made sources only from inside its own folders
  const at = path.join(work, 'liquid.mp4');
  fs.copyFileSync(got.file.path, at);
  return sources([{ id: 'layer', kind: 'footage', path: at }]);
}

/** The folder the 3D shot reads its model or font from. */
export async function shotAssets(need, dir, fetcher = gatedFetch) {
  fs.mkdirSync(dir, { recursive: true });
  const at = path.join(dir, need.glb ?? need.font);
  if (fs.existsSync(at)) return dir;
  if (need.font) {
    const res = await fetcher(FONT_URLS[need.font]);
    if (!res.ok) throw new Error(`the open font ${need.font} could not be `
      + `fetched (${res.status})`);
    fs.writeFileSync(at, Buffer.from(await res.arrayBuffer()));
    return dir;
  }
  const pipe = await import(pkg('asset-pipe/src/index.ts'));
  const want = Object.entries({ bottle: 'product-bottle',
    sculpture: 'abstract-sculpture', block: 'architectural-block' })
    .find(([, f]) => `${f}.glb` === need.glb)[1];
  const s = pipe.SAMPLES.find((x) => x.name === want);
  await pipe.buildSample(s, { outDir: dir, compression: 'none' });
  return dir;
}

/** The client's own model, copied under its own name into a folder of
 * its own (the folder the 3D shot reads), or the reason in words. */
function clientModel(pr, work, files) {
  const got = pickFile(files, pr.file, 'glb', 'scene-3d');
  if (got.why) return { why: got.why };
  const dir = path.join(work, 'client-model');
  fs.mkdirSync(dir, { recursive: true });
  const name = `${got.file.sha256.slice(0, 16)}.glb`;
  fs.copyFileSync(got.file.path, path.join(dir, name));
  return { dir, name };
}

async function threeD(motion, work, d, clientFiles) {
  const three = await import(pkg('studio/three-d/src/index.ts'));
  const pr = motion.props;
  const own = pr.subject === 'file' ? clientModel(pr, work, clientFiles)
    : undefined;
  if (own?.why) return fail(own.why);
  const ask = { subject: pr.subject, text: pr.text, lang: pr.lang ?? 'en',
    ...(own ? { file: own.name } : {}),
    flight: pr.flight ?? 'orbit', light: pr.light ?? 'sweep', ...SIZE,
    fps: FPS, seconds: 5 };
  const why = three.orderShotRefusal(ask);
  if (why.length) return fail(`scene-3d: ${why.join('; ')}`);
  const { shot, assets } = three.orderShot(ask);
  const dir = path.join(work, 'layer');
  const files = own ? own.dir : await d.assets(assets, path.join(
    os.tmpdir(), 'mf-order-assets'));
  const r = await d.shot(shot, { outDir: dir, textureDir: files });
  return sources([{ id: 'layer', kind: 'sequence', fps: FPS, alpha: true,
    path: path.join(dir, 'frame_%04d.png') }], { frames: r.frames });
}

/** The clip a tracker follows: the plate under a moving camera. */
export function footageComposition(canvas, plateFile, drift, frames) {
  const last = frames - 1;
  return { canvas: { ...canvas, frames },
  sources: [{ id: 'plate', kind: 'photograph', path: plateFile }],
  tracks: [{ id: 'under', clips: [{ id: 'plate', component: 'picture',
    from: 0, to: last, layer: 0, props: { source: 'plate',
      scrim: 'none', moveEase: 'linear', ...DRIFT[drift] } }] }],
  cues: [] };
}

async function pinned(motion, work, d, ctx) {
  const pr = motion.props;
  const clip = await d.footage(footageComposition(ctx.canvas,
    ctx.plateFile, pr.drift ?? 'left', ctx.frames), work);
  if (!clip.ok) return fail(`pinned-label: the clip could not be made: `
    + clip.message);
  const at = [(pr.x ?? 0.5) * ctx.canvas.width,
    (pr.y ?? 0.5) * ctx.canvas.height];
  const rep = await d.track(clip.file, { mode: 'point', at },
    { frames: ctx.frames });
  if (rep.lostAt !== null) {
    return fail(`pinned-label: ${rep.reason ?? 'the track was lost'}; `
      + 'a pin is never held across a gap, so pick a corner, a sign or '
      + 'an edge that stays in the picture while the camera moves');
  }
  const pin = await d.pin(rep.track);
  const kept = pin.points.filter(Boolean).length;
  return sources([{ id: 'footage', kind: 'footage', path: clip.file }],
    { under: 'footage', props: { track: JSON.stringify(pin) },
      tracked: { frames: pin.points.length, found: kept } });
}

/** The real doors: the 3D renderer, the studio render
 * of a clip, the tracker. A test passes its own. */
export const REAL_DOORS = {
  assets: shotAssets,
  shot: async (shot, o) => {
    const { threeRenderer } = await import(pkg(
      'studio/three-d/src/index.ts'));
    const r = await threeRenderer.render(shot, o);
    return { frames: r.frames ?? fs.readdirSync(o.outDir)
      .filter((f) => f.endsWith('.png')).length };
  },
  footage: async (comp, work) => (await import('./social-motion.mjs'))
    .renderClip(comp, work),
  track: async (file, spec, o) => (await import(pkg(
    'video-tools/src/track.ts'))).trackClip(file, spec, o),
  pin: async (t) => (await import(pkg('video-tools/src/track.ts')))
    .pinFile(t),
};

/** Makes the frames of one made component. `{ ok: true, made }` with
 * the sources to add, the source that replaces the plate under the
 * motion (`under`) and props to add; `{ ok: false, message }` in words.
 * `ctx` is { canvas, plateFile, frames }. */
export async function makeLayers({ motion, work, ctx, doors, files }) {
  const d = { ...REAL_DOORS, ...doors };
  fs.mkdirSync(work, { recursive: true });
  try {
    if (motion.component === 'liquid-flow') {
      return liquid(motion, work, files);
    }
    if (motion.component === 'scene-3d') {
      return await threeD(motion, work, d, files);
    }
    if (motion.component === 'pinned-label') {
      return await pinned(motion, work, d, ctx);
    }
    return sources([]);
  } catch (e) {
    return fail(`${motion.component}: ${String(e?.message ?? e)
      .slice(0, 400)}`);
  }
}
