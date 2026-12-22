// The motion of a reel or a story (LEDGER 4vy, capability reach R3): a
// piece of the social order that is a video, made from one component of
// the generated studio catalogue laid over the piece's plate picture
// and rendered through the studio's composition route, the same path
// the film editor's media_render reaches (packages/media-studio,
// createStudioMedia renderPiece). The model never writes a composition:
// it names a component and its props; this file builds the composition
// itself and refuses, in words, what the studio would refuse, before any
// render. Run under tsx.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { SCRIPT_TEXT } from './ad-script-text.mjs';
import { ALPHA_KINDS, SEAM_PROPS, STEPS_TEXT, extraParts, makeOverlays,
  prepareMotion, stepsRefusal, thenClips } from './social-motion-steps.mjs';
import { alphaOut, batchOf, batchRefusal, dialogueOf, fillProps,
  loopOf } from './social-motion-after.mjs';
import { makeCaptions } from './captions-run.mjs';
import { isMade, makeLayers, stubLayers } from './social-layers.mjs';
import { reframeFilm } from './reframe.mjs';
import { beatCuts } from './beat-cuts.mjs';
import { handoffFiles } from './edit-handoff.mjs';

const pkg = (f) => new URL(`../../packages/${f}`, import.meta.url).href;
const studioDir = new URL('../../packages/studio/', import.meta.url)
  .pathname;
const CLIENT = '00000000-0000-4000-8000-000000000003';

/** The vertical frame of a reel or a story, in pixels and frames. */
export const CANVAS = { width: 1080, height: 1920, fps: 30, frames: 150 };
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const FONTS = [['plex', 'en', 400, 'IBMPlexSans-Regular', 1],
  ['plex', 'en', 700, 'IBMPlexSans-Bold', 1],
  ['plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular', 1.17],
  ['plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold', 1.17]]
  .map(([id, lang, weight, f, scale]) => ({ id, lang, weight, scale,
    file: `../assets/fonts/${f}.woff2` }));
/** The delivery gate (LEDGER 4ae) wants motion blur and a camera move
 * with a focus and an aperture: a slow push, nothing the writer sets. */
const DRIFT = { zoom: 1.05, dx: 0, dy: 0, travel: 0.9, ease: 'sineInOut',
  focus: 1.8, aperture: 8 };
/** The id the plate picture has among a composition's sources. */
export const PLATE = 'plate';

/** The composition of a motion: the plate under, the component over.
 * The plate is graded down (gain 0.6) so light type over it keeps the
 * studio's 4.5 to 1 ground; a plate is not shown at full brightness.
 * `overlays` are Lottie or Rive frames laid over the plate; a motion's
 * `finish` and `then` (a second component and its join) are added.
 * `made` (social-layers.mjs) adds the sources of a made component and,
 * as `under`, the source that takes the plate's place under it. */
export function buildComposition(motion, plateFile, frames = CANVAS.frames,
  made = undefined, overlays = []) {
  const last = frames - 1;
  const under = made?.under ?? PLATE;
  const x = extraParts(motion, frames, overlays);
  const two = motion.then ? thenClips(motion, frames) : null;
  const props = { ...motion.props, ...made?.props };
  return { canvas: { ...CANVAS, frames }, safe: SAFE, fonts: FONTS,
    sources: [{ id: PLATE, kind: 'photograph', path: plateFile },
      ...(made?.sources ?? []), ...x.sources],
    tracks: [{ id: 'under', clips: [{ id: 'plate', component: 'picture',
      from: 0, to: last, layer: 0, props: { source: under,
        push: under === PLATE ? 1.06 : 1, gain: 0.6 } }] },
    { id: 'motion', clips: [...(two ? two.clips : [{ id: 'motion',
      component: motion.component, from: 0, to: last, layer: 3,
      props }]), ...x.clips] }], cues: [],
    ...(two ? { joins: [two.join] } : {}),
    ...(x.finish.length ? { finish: x.finish } : {}),
    camera: { moves: [{ id: 'drift', kind: 'push', from: 0, to: last,
      props: DRIFT }] }, render: { blurSamples: 4, shutter: 0.5 } };
}

/** The reasons, in words, a motion cannot be rendered; [] when it can.
 * Unknown component, wrong family, props the studio refuses. */
export async function motionRefusal(motion, files) {
  if (!motion || typeof motion !== 'object') {
    return ['a reel or a story needs `motion`: { family, component, '
      + 'props }, naming one component of the studio catalogue'];
  }
  const { family, component, props } = motion;
  if (typeof family !== 'string' || typeof component !== 'string'
    || !props || typeof props !== 'object' || Array.isArray(props)) {
    return ['motion is { family, component, props }: two names and an '
      + 'object of props'];
  }
  const reg = await import(pkg('studio/src/registry.ts'));
  const def = reg.componentOf(component);
  if (!def) {
    return [`the component "${component}" is not in the studio `
      + 'catalogue; use one the catalogue lists'];
  }
  if (def.meta.family !== family) {
    return [`the component "${component}" belongs to the family `
      + `"${def.meta.family}", not "${family}"`];
  }
  const steps = await stepsRefusal(motion, files);
  if (motion.batch) steps.push(...batchRefusal(motion.batch, props));
  if (steps.length) return steps;
  const v = await import(pkg('studio/src/validate.ts'));
  const row = motion.batch?.rows?.[0];
  const prep = await prepareMotion(row ? { ...motion, props:
    await fillProps(props, row) } : motion);
  const r = v.validateComposition(buildComposition(prep,
    '../assets/plates/check.png', CANVAS.frames, stubLayers(prep)));
  return r.ok ? [] : r.refusals.map(v.format);
}

/** What the writer may use: every component of the generated studio
 * catalogue, by family, with what it does and the props it must be
 * given. The plate is the source id `plate`. */
export async function catalogueSummary() {
  const reg = await import(pkg('studio/src/registry.ts'));
  const { isOptional } = await import(pkg('studio/src/props.ts'));
  const by = new Map();
  for (const c of reg.COMPONENT_LIST) {
    // the story family is built by code from a storyboard
    if (c.meta.family === 'story') continue;
    const given = SEAM_PROPS[c.meta.id] ?? [];
    const need = c.props.filter((s) => !isOptional(s)
      && !given.includes(s.name)).map((s) => s.name);
    const line = `- ${c.meta.id}: ${c.meta.purpose.split('. ')[0]
      .replace(/\.$/, '')}.${need.length ? ` Needs: ${need.join(', ')}.`
      : ''}${given.length ? ' The seam shapes the outline from your '
      + 'text; give no outline props.' : ''}`;
    by.set(c.meta.family, [...(by.get(c.meta.family) ?? []), line]);
  }
  return ['The studio catalogue for a reel or a story. A reel or a '
    + 'story is a video: give it `motion` = { family, component, props } '
    + 'naming ONE component below (its family is the heading). The '
    + `plate picture you describe is the source id "${PLATE}"; a `
    + 'component that takes a source takes that id. The family `made` '
    + 'is made for the order before the film: liquid-flow, scene-3d and '
    + 'pinned-label are drawn, shot or tracked by the order from the '
    + 'props you give, and puppet-figure builds its own rig; never name '
    + 'their source or track. Text props are '
    + '{ text, lang } with lang "en" or "ar". Props outside what the '
    + 'component takes are refused.',
  ...[...by].map(([f, l]) => `\n### ${f}\n${l.join('\n')}`),
  STEPS_TEXT, SCRIPT_TEXT].join('\n');
}

const read = async (files, ref) => {
  const got = await files.read(CLIENT, ref);
  if (!got.ok) throw new Error(got.message);
  return Buffer.from(got.bytes);
};

/** The composition route's doors over a file store of this render. */
async function doorsOf(comp) {
  const mk = await import(pkg('marketing/src/marketing/index.ts'));
  const { createStudioMedia } = await import(pkg(
    'media-studio/src/index.ts'));
  const clock = mk.marketingTestClock(new Date().toISOString());
  const files = mk.marketingMemoryFiles(clock.port);
  const media = createStudioMedia({ files, clock: clock.port,
    workRoot: os.tmpdir(), workers: 2 });
  const put = await files.put(CLIENT, { purpose: 'request-sheet',
    extension: 'json', bytes: new TextEncoder().encode(JSON.stringify({
      route: 'composition', source: JSON.stringify(comp),
      files: [] })) });
  return { files, media, put };
}

/** Renders a composition through the studio's composition route into
 * `dir` as `<id>.mp4` and `<id>-sheet.png`; `{ ok: false, message }`
 * when the studio refuses or fails. */
export async function renderComp(comp, id, dir) {
  const { files, media, put } = await doorsOf(comp);
  if (!put.ok) return { ok: false, message: put.message };
  const r = await media.renderPiece(CLIENT, { piece: id,
    route: 'composition', source: put.ref, mode: 'final' });
  if (!r.ok) return { ok: false, message: r.message };
  const o = r.rendered;
  fs.mkdirSync(dir, { recursive: true });
  const film = path.join(dir, `${id}.mp4`);
  const sheet = path.join(dir, `${id}-sheet.png`);
  fs.writeFileSync(film, await read(files, o.file));
  fs.writeFileSync(sheet, await read(files, o.contactSheet));
  return { ok: true, film, sheet, measures: o.measures,
    frames: o.frames.map((f) => f.atMs) };
}

/** Frames of a composition as PNG bytes, at each of `times`. */
export async function stillsOf(comp, times) {
  const { files, media, put } = await doorsOf(comp);
  if (!put.ok) throw new Error(put.message);
  const r = await media.renderPiece(CLIENT, { piece: 'stills',
    route: 'composition', source: put.ref, mode: 'stills', times });
  if (!r.ok) throw new Error(r.message);
  return Promise.all(r.rendered.frames.map((f) => read(files, f.ref)));
}

/** `use(path)` with the plate written where a composition may read it,
 * under a name of this call's own, removed after; null for no plate. */
export async function withPlate(plate, use) {
  if (!plate) return use(undefined);
  const own = `${createHash('sha256').update(plate).digest('hex')
    .slice(0, 16)}-${process.pid}-${randomUUID().slice(0, 8)}`;
  const file = path.join(studioDir, 'assets', 'plates', `${own}.png`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, plate);
  try { return await use(`../assets/plates/${own}.png`); } finally {
    fs.rmSync(file, { force: true });
  }
}

/** A clip of a composition, kept in `dir` for the tracker to read. */
export async function renderClip(comp, dir) {
  try {
    const r = await renderComp({ ...comp, fonts: FONTS, safe: SAFE },
      'clip', dir);
    return r.ok ? { ok: true, file: r.film } : r;
  } catch (e) {
    return { ok: false, message: String(e?.message ?? e).slice(0, 400) };
  }
}

/** Renders a motion over its plate: the film, its contact sheet and
 * its measures, kept in `dir` as `<id>.mp4` and `<id>-sheet.png`, and
 * what its steps made (`more`: files and a record each). `{ ok: false,
 * message }` when the studio refuses or fails; the caller records it
 * and goes on. A made component (social-layers.mjs) has its frames
 * made first, in a work folder removed after. */
export async function renderMotion({ motion, plate, id, dir, doors,
  files }) {
  const hash = createHash('sha256').update(plate).digest('hex')
    .slice(0, 16);
  const plates = path.join(studioDir, 'assets', 'plates');
  // the name is this render's own: two renders of one plate at once
  // (two orders, two test runs) must not meet the file the other is
  // using, nor remove it when they finish
  const own = `${hash}-${process.pid}-${randomUUID().slice(0, 8)}`;
  const plateFile = path.join(plates, `${own}.png`);
  // made frames must sit inside the studio's folders to be read
  const madeRoot = path.join(studioDir, 'assets', 'made');
  fs.mkdirSync(madeRoot, { recursive: true });
  const work = fs.mkdtempSync(path.join(madeRoot, 'm-'));
  let ov = { overlays: [], cleanup: () => {} };
  try {
    fs.mkdirSync(path.dirname(plateFile), { recursive: true });
    fs.writeFileSync(plateFile, plate);
    const row = motion.batch?.rows?.[0];
    const prep = await prepareMotion(row ? { ...motion, props:
      await fillProps(motion.props, row) } : motion);
    ov = await makeOverlays(prep, files);
    const rel = `../assets/plates/${own}.png`;
    let made;
    if (isMade(prep)) {
      const m = await makeLayers({ motion: prep, work, doors, files,
        ctx: {
        canvas: { width: CANVAS.width, height: CANVAS.height,
          fps: CANVAS.fps }, plateFile: rel, frames: CANVAS.frames } });
      if (!m.ok) return m;
      made = m.made;
    }
    const comp = buildComposition(prep, rel, CANVAS.frames, made,
      ov.overlays);
    const r = await renderComp(comp, id, dir);
    if (!r.ok) return r;
    const more = await steps({ motion, rel, comp, id, dir,
      film: r.film, overlays: ov.overlays });
    return { ...r, more, ...(made ? { made: { frames: made.frames,
      tracked: made.tracked } } : {}) };
  } catch (e) {
    return { ok: false, message: String(e?.message ?? e).slice(0, 500) };
  } finally {
    ov.cleanup();
    fs.rmSync(plateFile, { force: true });
    fs.rmSync(work, { recursive: true, force: true });
  }
}

/** The steps beside the film: alpha, loop, batch, dialogue, reframe,
 * beats, handoff, captions. Each says
 * what it made or why it could not; one failing does not stop the
 * film. */
async function steps({ motion, rel, comp, id, dir, film, overlays }) {
  const out = { files: [], record: {} };
  const put = (key, r) => {
    if (r.error) out.record[key] = { error: r.error };
    else { out.files.push(...r.files); out.record[key] = r.record; }
  };
  if (motion.alpha) put('alpha', await alphaOut({ comp, id, dir,
    kind: ALPHA_KINDS[motion.alpha] }));
  if (motion.loop) put('loop', await loopOf({ film }));
  if (motion.batch) put('batch', await batchOf({ batch: motion.batch,
    comp: buildComposition(motion, rel, CANVAS.frames, undefined,
      overlays), id, dir }));
  if (motion.dialogue) put('dialogue', await dialogueOf({
    dialogue: motion.dialogue }));
  if (motion.reframe) put('reframe', await reframeFilm({ film, id, dir,
    spec: motion.reframe }));
  if (motion.beats) put('beats', await beatCuts({ id, dir, spec:
    motion.beats, seconds: CANVAS.frames / CANVAS.fps }));
  if (motion.handoff) put('handoff', await handoffFiles({ film, id, dir,
    reframe: out.record.reframe, beats: out.record.beats }));
  if (motion.captions) put('captions', await makeCaptions({
    captions: motion.captions, dir, id, film }));
  return out;
}
