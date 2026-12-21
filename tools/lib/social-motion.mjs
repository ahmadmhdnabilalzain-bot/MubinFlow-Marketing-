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
import { createHash } from 'node:crypto';
import { SEAM_PROPS, STEPS_TEXT, extraParts, makeOverlays, prepareMotion,
  stepsRefusal, thenClips } from './social-motion-steps.mjs';
import { alphaOut, batchOf, batchRefusal, dialogueOf, fillProps,
  loopOf } from './social-motion-after.mjs';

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
/** The id the plate picture has among a composition's sources. */
export const PLATE = 'plate';

/** The composition of a motion: the plate under, the component over.
 * The plate is graded down (gain 0.6) so light type over it keeps the
 * studio's 4.5 to 1 ground; a plate is not shown at full brightness.
 * `overlays` are Lottie or Rive frames laid over the plate; a motion's
 * `finish` and `then` (a second component and its join) are added. */
export function buildComposition(motion, plateFile, frames = CANVAS.frames,
  overlays = []) {
  const last = frames - 1;
  const x = extraParts(motion, frames, overlays);
  const two = motion.then ? thenClips(motion, frames) : null;
  return { canvas: { ...CANVAS, frames }, safe: SAFE, fonts: FONTS,
    sources: [{ id: PLATE, kind: 'photograph', path: plateFile },
      ...x.sources],
    tracks: [{ id: 'under', clips: [{ id: 'plate', component: 'picture',
      from: 0, to: last, layer: 0, props: { source: PLATE,
        push: 1.06, gain: 0.6 } }] },
    { id: 'motion', clips: [...(two ? two.clips : [{ id: 'motion',
      component: motion.component, from: 0, to: last, layer: 3,
      props: motion.props }]), ...x.clips] }], cues: [],
    ...(two ? { joins: [two.join] } : {}),
    ...(x.finish.length ? { finish: x.finish } : {}) };
}

/** The reasons, in words, a motion cannot be rendered; [] when it can.
 * Unknown component, wrong family, props the studio refuses. */
export async function motionRefusal(motion) {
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
  const steps = await stepsRefusal(motion);
  if (motion.batch) steps.push(...batchRefusal(motion.batch, props));
  if (steps.length) return steps;
  const v = await import(pkg('studio/src/validate.ts'));
  const row = motion.batch?.rows?.[0];
  const made = await prepareMotion(row ? { ...motion, props:
    await fillProps(props, row) } : motion);
  const r = v.validateComposition(buildComposition(made,
    '../assets/plates/check.png'));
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
    + 'component that takes a source takes that id. Text props are '
    + '{ text, lang } with lang "en" or "ar". Props outside what the '
    + 'component takes are refused.',
  ...[...by].map(([f, l]) => `\n### ${f}\n${l.join('\n')}`),
  STEPS_TEXT].join('\n');
}

const read = async (files, ref) => {
  const got = await files.read(CLIENT, ref);
  if (!got.ok) throw new Error(got.message);
  return Buffer.from(got.bytes);
};

/** Renders a motion over its plate: the film, its contact sheet and
 * its measures, kept in `dir` as `<id>.mp4` and `<id>-sheet.png`, and
 * what its steps made (`more`: files and a record each). `{ ok: false,
 * message }` when the studio refuses or fails; the caller records it
 * and goes on. */
export async function renderMotion({ motion, plate, id, dir }) {
  const hash = createHash('sha256').update(plate).digest('hex')
    .slice(0, 16);
  const plateFile = path.join(studioDir, 'assets', 'plates', `${hash}.png`);
  let ov = { overlays: [], cleanup: () => {} };
  try {
    fs.mkdirSync(path.dirname(plateFile), { recursive: true });
    fs.writeFileSync(plateFile, plate);
    const row = motion.batch?.rows?.[0];
    const made = await prepareMotion(row ? { ...motion, props:
      await fillProps(motion.props, row) } : motion);
    ov = await makeOverlays(made);
    const rel = `../assets/plates/${hash}.png`;
    const comp = buildComposition(made, rel, CANVAS.frames, ov.overlays);
    const r = await studioFilm(comp, id, dir);
    if (!r.ok) return r;
    const more = await steps({ motion, made, rel, comp, id, dir,
      film: r.film, overlays: ov.overlays });
    return { ...r, more };
  } catch (e) {
    return { ok: false, message: String(e?.message ?? e).slice(0, 500) };
  } finally { ov.cleanup(); fs.rmSync(plateFile, { force: true }); }
}

/** The steps beside the film: alpha, loop, batch, dialogue. Each says
 * what it made or why it could not; one failing does not stop the
 * film. */
async function steps({ motion, made, rel, comp, id, dir, film, overlays }) {
  const out = { files: [], record: {} };
  const put = (key, r) => {
    if (r.error) out.record[key] = { error: r.error };
    else { out.files.push(...r.files); out.record[key] = r.record; }
  };
  if (motion.alpha) put('alpha', await alphaOut({ comp, id, dir }));
  if (motion.loop) put('loop', await loopOf({ film }));
  if (motion.batch) put('batch', await batchOf({ batch: motion.batch,
    comp: buildComposition(motion, rel, CANVAS.frames, overlays), id,
    dir }));
  if (motion.dialogue) put('dialogue', await dialogueOf({
    dialogue: motion.dialogue }));
  return out;
}

/** The studio's composition route: the film, sheet and measures. */
async function studioFilm(comp, id, dir) {
  const mk = await import(pkg('marketing/src/marketing/index.ts'));
  const { createStudioMedia } = await import(pkg(
    'media-studio/src/index.ts'));
  const clock = mk.marketingTestClock(new Date().toISOString());
  const files = mk.marketingMemoryFiles(clock.port);
  const media = createStudioMedia({ files, clock: clock.port,
    workRoot: os.tmpdir(), workers: 2 });
  const put = await files.put(CLIENT, { purpose: 'request-sheet',
    extension: 'json', bytes: new TextEncoder().encode(JSON.stringify({
      route: 'composition', source: JSON.stringify(comp), files: [] })) });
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
