// The editor's bench: each operation tries a change, shows it against
// what it was, and returns the timeline with the change applied, so
// the agent can keep it or throw it away.
import path from "node:path";
import { autoExpose, gradeSchema, matchGrade, type GradeIn, type Mask }
  from "./grade";
import { measureSpan } from "./look";
import { draftEngine, type Env as BaseEnv, type FinishingEngine }
  from "./finishing";
import type { Change } from "./review";
import { keyCoverage, MIN_SCREEN, type Key } from "./key";
import { noiseFloor } from "./clean";
import { distance } from "./stats";
import { videoTrack, type Timeline } from "./timeline";

type Env = BaseEnv & { engine?: FinishingEngine };
const eng = (e: Env): FinishingEngine => e.engine ?? draftEngine;

const clipOf = (t: Timeline, id: string) => {
  const c = (videoTrack(t)?.items ?? []).find((x) => x.id === id);
  if (!c) throw new Error(`no clip "${id}"`);
  return c;
};

const srcFile = (t: Timeline, e: Env, id: string) => path.resolve(e.base,
  t.sources.find((s) => s.id === clipOf(t, id).source)?.path ?? "");

/** A primary correction for one clip. */
export const setGrade = (t: Timeline, e: Env, clip: string,
  grade: GradeIn): Promise<Change> => eng(e).change(t, e, clip,
  { grade: gradeSchema.parse(grade) });

/** A look (a table) over the whole film, shown on one clip. */
export const setLook = (t: Timeline, e: Env, clip: string,
  look: NonNullable<Timeline["look"]>): Promise<Change> =>
  eng(e).change(t, e, clip, {}, { ...t, look });

/** Brightens (or darkens) a clip to a target without clipping. */
export async function expose(t: Timeline, e: Env, clip: string,
  o: { target?: number; ceiling?: number } = {}) {
  const c = clipOf(t, clip);
  const m = await measureSpan(srcFile(t, e, clip), c.in, c.out);
  const grade = autoExpose(m, o);
  return { grade, change: await eng(e).change(t, e, clip,
    { grade }) };
}

/** Brings `target` to the colour and light of `reference` (the two
 * clips as they are cut, before any grade), and reports the distance
 * of their mean colours before and after on the 0 to 255 scale. */
export async function match(t: Timeline, e: Env, reference: string,
  target: string) {
  const r = clipOf(t, reference);
  const c = clipOf(t, target);
  const mr = await measureSpan(srcFile(t, e, reference), r.in, r.out);
  const mt = await measureSpan(srcFile(t, e, target), c.in, c.out);
  const grade = matchGrade(mt, mr);
  const change = await eng(e).change(t, e, target, { grade });
  return { grade, change, distanceBefore: distance(mt, mr),
    distanceAfter: distance(change.after.measures, mr) };
}

/** Steadies a shaky clip (two passes); shake is reported before and
 * after as a share of the frame width. */
export const steady = (t: Timeline, e: Env, clip: string,
  smoothing = 12): Promise<Change> => eng(e).change(t, e, clip,
  { fix: { ...clipOf(t, clip).fix,
    stabilise: { smoothing, zoom: 0 } } });

/** Cleans grain; strength 1 (light) to 10 (heavy). */
export const denoise = (t: Timeline, e: Env, clip: string,
  strength = 4): Promise<Change> => eng(e).change(t, e, clip,
  { fix: { ...clipOf(t, clip).fix, denoise: { strength } } });

/** A correction inside a soft shape only (a window, a face, a corner). */
export const localGrade = (t: Timeline, e: Env, clip: string,
  mask: Mask, grade: GradeIn): Promise<Change> =>
  eng(e).change(t, e, clip,
    { local: { mask, grade: gradeSchema.parse(grade) } });

/** Takes hum and hiss down in a clip's voice; strength 1 to 10. The
 * noise floor is measured from the clip's own pauses. */
export async function clean(t: Timeline, e: Env, clip: string,
  strength = 4) {
  const c = clipOf(t, clip);
  const floorDb = await noiseFloor(srcFile(t, e, clip), c.in,
    c.out - c.in);
  return { floorDb, change: await eng(e).change(t, e, clip,
    { audio: { ...c.audio, clean: { strength, floorDb } } }) };
}

/** Keys a clip's screen colour out over a flat colour. Refused when
 * the screen colour is not a real share of the frame: a key on a
 * plain background would eat the subject. */
export async function keyClip(t: Timeline, e: Env, clip: string,
  key: Key) {
  const c = clipOf(t, clip);
  const mid = c.in + (c.out - c.in) / 2;
  const coverage = await keyCoverage(srcFile(t, e, clip), mid, key);
  if (coverage < MIN_SCREEN) {
    throw new Error(`no screen: only ${(coverage * 100).toFixed(1)}% of `
      + `the frame is ${key.colour} (at least ${MIN_SCREEN * 100}% is `
      + "needed); shoot on a plain screen or name its colour");
  }
  return { coverage, change: await eng(e).change(t, e, clip, { key }) };
}
