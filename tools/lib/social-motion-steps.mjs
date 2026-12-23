// The order steps a reel's motion may ask for besides its one component
// (LEDGER 4vy, capability reach): a stylised look, a join to a second
// component, a Lottie written and played, a Rive file played, and the
// shaped outline a write-on needs. The writer names them in
// `motion` (family, component, props, plus the keys below); this file
// refuses what the studio would refuse, in words, before any render,
// and builds the composition pieces. Run under tsx.
import { dialogueRefusal } from './social-genfilm-plan.mjs';
import { reframeRefusal } from './reframe.mjs';
import { beatsRefusal } from './beat-cuts.mjs';
import { RATIOS, captionsRefusal } from './captions-spec.mjs';
import { craftRefusal, craftText } from './craft-lines.mjs';
import { pickFile } from './social-motion-files.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

const pkg = (f) => new URL(`../../packages/${f}`, import.meta.url).href;
const studioDir = new URL('../../packages/studio/', import.meta.url)
  .pathname;
const repoDir = new URL('../../', import.meta.url).pathname;

/** The steps a motion may carry, and the props the seam fills itself. */
export const STEP_KEYS = ['finish', 'then', 'lottie', 'rive', 'alpha',
  'loop', 'batch', 'dialogue', 'reframe', 'beats', 'handoff',
  'captions', 'craft'];
/** Props of a component that the seam makes; the writer gives none. */
export const SEAM_PROPS = { 'write-on': ['outline', 'outlineWidth',
  'outlineAscent', 'outlineDescent'] };
/** The Rive files the order may play (name -> file in the repository). */
export const RIVE_FILES = { birb:
  'lab/cap-map/video-b/cm-vb-rive-play/source/birb.riv' };
/** What `alpha` may be, and the studio's kind each one writes. */
export const ALPHA_KINDS = { true: 'webm-vp9', prores: 'prores-4444' };
export const LOTTIES = ['loader', 'tick', 'word'];
const FONT_OF = { en: 'noto-sans-bold', ar: 'noto-sans-arabic-bold' };
/** What the writer reads of the steps (added to the catalogue text). */
export const STEPS_TEXT = [
  '\n### Steps of a motion (optional keys of `motion`, beside the one '
  + 'component)',
  '- finish: { kind, props }: a stylised look over the whole film: '
  + 'halftone, dither, posterise or ink-edge (props: strength 0 to 1, '
  + 'and the look\'s own).',
  '- then: { family, component, props, join: { kind, props, frames } }: '
  + 'a second component after the first, joined by ripple, liquid, '
  + 'slices, iris or checker (no text on screen through the join).',
  '- lottie: { make: loader | tick | word, text, lang }: a light '
  + 'animation written from code and laid over the plate; or { file: '
  + '<id> }: a Lottie the client attached to the order, played as it is.',
  '- rive: { file: birb, inputs: { dance: true } }: a Rive character '
  + 'file played over the plate; inputs by name; `file` may be the id '
  + 'of a Rive file the client attached to the order.',
  '- alpha: true or "prores": also deliver the motion alone on a clear '
  + 'background to lay over the client\'s own footage: true gives WebM '
  + 'with alpha, "prores" gives a ProRes 4444 MOV for an editor.',
  '- loop: true: check that the film loops without a jump at its seam; '
  + 'the figures are kept with the film.',
  '- batch: { rows: [{ id, key: value }] } up to 5 rows: the motion '
  + 'props hold {{key}} holes; one film is made for each row (a '
  + 'wrapped film for each person or product).',
  '- dialogue: { line, scene }: plan one spoken take for the line '
  + '(its length is fitted before any spend); a call is planned only '
  + 'when the client\'s locked speaker and voice are on the order.',
  '- reframe: { subject, ratios }: the film cropped to 9:16, 4:5 and '
  + '1:1 (ratios: some of them) with the subject followed and kept in '
  + 'frame; subject is "auto" or its box { x, y, w, h } on the first '
  + 'frame as shares 0 to 1. Refused in words when the subject cannot '
  + 'stay inside a crop.',
  '- beats: { bed, cuts, within, every }: the beats of a music bed '
  + '(pulse-120 or pulse-96) found, and the cut times asked (seconds) '
  + 'moved to the nearest beat within `within` seconds; a cut offer '
  + 'every `every` beats (4, a bar).',
  '- handoff: true: the edit also written as OpenTimelineIO (.otio) '
  + 'for a human editor: the master, and each crop, with beat markers.',
  '- captions: { lang, audio, ratio?, model?, burn? }: timed captions '
  + 'for a voice-over file kept beside the film (`audio`, a file name): '
  + 'heard locally, grouped to reading speed, written as SRT and ASS '
  + '(Arabic right to left), the sound set to -14 LUFS, and burned in '
  + 'inside the frame\'s safe zone. lang is en or ar; ratio 9:16 (the '
  + 'film\'s own), 4:5 or 1:1 with burn false.',
  craftText(),
].join('\n');

const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Gives a write-on its shaped outline: the word is shaped whole by
 * vector-kit (Arabic keeps its joined forms). Other motions are
 * returned as they are. */
export async function prepareMotion(motion) {
  if (motion.component !== 'write-on') return motion;
  const t = motion.props.text;
  if (!obj(t) || typeof t.text !== 'string' || !FONT_OF[t.lang]) {
    return motion;
  }
  const vk = await import(pkg('vector-kit/src/index.ts'));
  const wo = await import(pkg('studio/src/families/write-on/outline.ts'));
  const run = await vk.outlineText(FONT_OF[t.lang], t.text, 200);
  const o = wo.outlineOf(run);
  return { ...motion, props: { ...motion.props, outline: o.d,
    outlineWidth: o.width, outlineAscent: o.ascent,
    outlineDescent: o.descent } };
}

async function kindReasons(def, label, kind, props) {
  if (!def) return [`${label} "${kind}" is not in the studio catalogue`];
  const pr = await import(pkg('studio/src/props.ts'));
  const r = pr.propsSchema(def.props).safeParse(props ?? {});
  return r.success ? [] : r.error.issues.map((i) =>
    `${label} "${kind}": ${i.path.join('.') || 'props'} ${i.message}`);
}

/** The reasons a step asked for cannot be made; [] when it can. */
export async function stepsRefusal(motion, files) {
  const reg = await import(pkg('studio/src/registry.ts'));
  const out = [];
  const bad = (m) => out.push(m);
  for (const k of Object.keys(motion)) {
    if (!['family', 'component', 'props', ...STEP_KEYS].includes(k)) {
      bad(`motion has no key "${k}"; its steps are ${STEP_KEYS.join(', ')}`);
    }
  }
  const f = motion.finish;
  if (f) out.push(...(obj(f) ? await kindReasons(reg.finishOf(f.kind),
    'finish look', f.kind, f.props) : ['finish is { kind, props }']));
  const t = motion.then;
  if (t) out.push(...await thenReasons(reg, t));
  if (motion.lottie) out.push(...lottieReasons(motion.lottie, files));
  const pr = motion.props;
  if (motion.component === 'scene-3d' && pr?.subject === 'file') {
    const g = pickFile(files, pr.file, 'glb', 'scene-3d.file');
    if (g.why) bad(g.why);
  }
  if (motion.dialogue && typeof motion.dialogue.line !== 'string') {
    bad('dialogue is { line, scene }: the line is the words spoken');
  } else if (motion.dialogue) out.push(...dialogueRefusal(motion.dialogue));
  if (motion.craft !== undefined) out.push(...craftRefusal(motion.craft));
  if (motion.reframe) out.push(...reframeRefusal(motion.reframe));
  if (motion.beats) out.push(...beatsRefusal(motion.beats));
  if (motion.captions !== undefined) out.push(...captionsRefusal(
    motion.captions, RATIOS['9:16']));
  if (motion.alpha !== undefined && !Object.hasOwn(ALPHA_KINDS, motion.alpha)) {
    bad('alpha is true (WebM with alpha), "prores" (ProRes 4444) or '
      + 'left out');
  }
  for (const k of ['loop', 'handoff']) {
    if (motion[k] !== undefined && motion[k] !== true) {
      bad(`${k} is true or left out`);
    }
  }
  const rv = motion.rive;
  if (rv && !RIVE_FILES[rv.file]) {
    const g = files?.[rv.file] ? pickFile(files, rv.file, 'rive',
      'rive.file') : { why: `rive.file is one of ${Object.keys(RIVE_FILES)
      .join(', ')}${files ? ', or a Rive file of the order' : ''}` };
    if (g.why) bad(g.why);
  }
  return out;
}

function lottieReasons(lt, files) {
  const both = lt.file !== undefined && lt.make !== undefined;
  if (both) return ['lottie is { make } or { file }, not both'];
  if (lt.file !== undefined) {
    const g = pickFile(files, lt.file, 'lottie', 'lottie.file');
    return g.why ? [g.why] : [];
  }
  return LOTTIES.includes(lt.make) ? []
    : [`lottie.make is one of ${LOTTIES.join(', ')}, or lottie.file is `
      + 'a Lottie the client attached'];
}

async function thenReasons(reg, t) {
  if (!obj(t) || !obj(t.join) || !t.component || !obj(t.props)) {
    return ['then is { family, component, props, join: { kind, props } }'];
  }
  const def = reg.componentOf(t.component);
  const why = !def ? [`then: component "${t.component}" is not in the `
    + 'studio catalogue'] : def.meta.family !== t.family
    ? [`then: "${t.component}" belongs to "${def.meta.family}"`] : [];
  return [...why, ...await kindReasons(reg.joinOf(t.join.kind),
    'join', t.join.kind, t.join.props)];
}

/** The pieces a motion adds to its composition: sources, the clips
 * over the plate, a second clip and its join, the finish chain. */
export function extraParts(motion, frames, overlays = []) {
  const last = frames - 1;
  const parts = { sources: overlays.map((o) => o.source),
    clips: overlays.map((o, i) => ({ id: `ovl${i}`, component: 'overlay',
      from: 0, to: last, layer: 4,
      props: { source: o.source.id, ...o.place } })),
    joins: [], finish: [] };
  if (motion.finish) parts.finish.push({ id: 'look',
    kind: motion.finish.kind, props: motion.finish.props ?? {} });
  return parts;
}

/** The first and second clip of a motion with `then`: the join sits
 * in the middle of the film. */
export function thenClips(motion, frames) {
  const t = motion.then;
  const n = Math.min(t.join.frames ?? 20, 60);
  const at = Math.floor(frames / 2) - Math.floor(n / 2);
  return { at, n, clips: [{ id: 'motion', component: motion.component,
    from: 0, to: at + n - 1, layer: 3, props: motion.props },
  { id: 'motion-b', component: t.component, from: at, to: frames - 1,
    layer: 3, props: t.props }],
  join: { id: 'join', kind: t.join.kind, out: 'motion', in: 'motion-b',
    at, frames: n, props: t.join.props ?? {} } };
}

// its own folder each time: pieces render side by side, and each removes
// its frames when done
const seqDir = (key) => path.join(studioDir, 'assets', 'plates',
  `seq-${createHash('sha256').update(key).digest('hex').slice(0, 12)}-`
  + randomUUID().slice(0, 8));
const place = { x: 0.5, y: 0.5, width: 0.5 };

/** Writes a light Lottie from code and plays it to alpha frames. */
export async function lottieFrames(spec, files) {
  const lk = await import(pkg('lottie-kit/src/index.ts'));
  const { renderLottie } = await import(pkg('studio/src/lottie/index.ts'));
  const own = spec.file !== undefined ? files?.[spec.file] : undefined;
  if (spec.file !== undefined && !own) throw new Error('lottie.file '
    + `"${spec.file}" is not a file of this order`);
  const dir = seqDir(`lottie-${JSON.stringify(spec)}-${own?.sha256 ?? ''}`);
  fs.mkdirSync(dir, { recursive: true });
  const json = path.join(dir, 'anim.json');
  if (own) fs.copyFileSync(own.path, json);
  else lk.writeLottie(json, lk.loader && spec.make === 'loader'
    ? lk.loader() : spec.make === 'tick' ? lk.successTick()
      : await wordLottie(lk, spec));
  const frames = path.join(dir, 'frames');
  const r = await renderLottie({ file: json, outDir: frames, width: 540 });
  return { source: r.source('lottie'), place: { ...place, ...(spec.at
    ?? {}) }, dir, count: r.count, json };
}

async function wordLottie(lk, spec) {
  const vk = await import(pkg('vector-kit/src/index.ts'));
  const lang = spec.lang === 'ar' ? 'ar' : 'en';
  const o = await vk.outlineText(FONT_OF[lang], String(spec.text ?? ''), 96);
  const [h, w] = [160, Math.max(400, Math.ceil(o.width) + 40)];
  const shape = lk.outlineShape('word', o, '#ffffff');
  const parts = shape.it.slice(0, -2);
  const pos = lk.still([(w - o.width) / 2, h / 2 + o.ascent / 2]);
  const ink = lk.group('ink', [...parts, lk.trim('write', { end: lk.move([
    { t: 0, v: 0, ease: 'easeInOut' }, { t: 36, v: 100 }]) }),
  lk.stroke('line', '#ffffff', { width: 2.5 })], { p: pos });
  const solid = lk.group('solid', [...parts, lk.fill('fill', '#ffffff')],
    { p: pos, o: lk.move([{ t: 30, v: 0, ease: 'easeOut' },
      { t: 48, v: 100 }]) });
  return lk.animation({ name: 'word', width: w, height: h, fps: 30,
    frames: 60 }, [{ name: 'solid', shapes: [solid] },
    { name: 'ink', shapes: [ink] }]);
}

/** Plays a Rive file to alpha frames (inputs by name). */
export async function riveFrames(spec, files) {
  const { renderRive } = await import(pkg('studio/src/rive/index.ts'));
  const own = RIVE_FILES[spec.file] ? undefined : files?.[spec.file];
  if (!RIVE_FILES[spec.file] && !own) throw new Error('rive.file '
    + `"${spec.file}" is neither a sample nor a file of this order`);
  const dir = seqDir(`rive-${JSON.stringify(spec)}-${own?.sha256 ?? ''}`);
  const r = await renderRive({ file: own ? own.path : path.join(repoDir,
    RIVE_FILES[spec.file]), outDir: dir, width: 384, height: 384,
  frames: 60, fps: 30, prefix: 'f',
  ...(spec.stateMachine ? { stateMachine: spec.stateMachine } : {}),
  ...(spec.inputs ? { inputs: spec.inputs } : {}) });
  r.frames.forEach((f, i) => fs.renameSync(f, path.join(dir,
    `${String(i + 1).padStart(5, '0')}.png`)));
  return { source: { id: 'rive', kind: 'sequence', path: path.join(dir,
    '%05d.png'), fps: r.fps, alpha: true }, place: { ...place, y: 0.4,
    ...(spec.at ?? {}) }, dir, count: r.frames.length, played: {
    artboard: r.artboard, stateMachine: r.stateMachine,
    inputs: r.inputs } };
}

/** The overlays a motion asks for, made; `cleanup` removes their
 * frames. */
export async function makeOverlays(motion, files) {
  const made = [];
  if (motion.lottie) made.push(await lottieFrames(motion.lottie, files));
  if (motion.rive) made.push(await riveFrames(motion.rive, files));
  return { overlays: made, cleanup: () => made.forEach((m) =>
    fs.rmSync(m.dir, { recursive: true, force: true })) };
}
