// What a sequence may ask for. Every refusal says why, in words a
// maker can act on.
import { CLASSES } from '../../../tools/lib/frame-rate.mjs';
import { EASES, TRANSITIONS } from "./types";
import type { SequenceSpec, Shot } from "./types";

export const LIMITS = {
  minWidth: 320, maxWidth: 3840,
  // 24 is a cinematic film's; 30 to 60 is animation (rule 5ai)
  fps: [CLASSES.cinematic.deliver, CLASSES.animation.deliver,
    CLASSES.animation.max],
  maxShots: 12, minShotSeconds: 0.5, maxShotSeconds: 15,
  maxJoinSeconds: 3, minVisibleSeconds: 0.25,
  minCrf: 12, maxCrf: 40, maxTotalFrames: 3600,
  // Megapixels drawn a second (width x height x fps): 3840x2160 at
  // 60 fps (498) fits.
  maxMegapixelsPerSecond: 1000,
  // Longest side of one picture, still or frame.
  minSide: 2, maxSide: 8192,
};

export const FORMATS = ["mp4", "webm"];
export const STILL_FORMATS = ["png", "jpeg"];

export function sizeOf(width: number, aspect: [number, number] = [16, 9]):
  [number, number] {
  const h = Math.round(width * aspect[1] / aspect[0] / 2) * 2;
  return [Math.round(width / 2) * 2, h];
}

export function checkWidth(width: number, out: string[]): void {
  const { minWidth: lo, maxWidth: hi } = LIMITS;
  if (!Number.isFinite(width) || width < lo || width > hi)
    out.push(`width ${width} is outside ${lo} to ${hi}`);
}

// An aspect must be two positive numbers that make a picture whose
// sides are both inside the limits at this width.
export function checkAspect(aspect: [number, number] | undefined,
  width: number, out: string[]): void {
  if (!aspect) return;
  const [a, b] = aspect, { minSide: lo, maxSide: hi } = LIMITS;
  if (!(Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0))
    return void out.push(`aspect ${a}:${b} needs two positive numbers`);
  if (!Number.isFinite(width)) return;
  const [w, h] = sizeOf(width, aspect);
  if (!(w >= lo && w <= hi && h >= lo && h <= hi))
    out.push(`aspect ${a}:${b} at width ${width} makes ${w}x${h}; each ` +
      `side must be ${lo} to ${hi}`);
}

export function checkShot(s: Shot, i: number, out: string[],
  hasLook?: (id: string) => boolean): void {
  const n = i + 1, { minShotSeconds: lo, maxShotSeconds: hi } = LIMITS;
  if (hasLook && !hasLook(s.look)) out.push(`no such look: ${s.look}`);
  if (!(s.seconds >= lo && s.seconds <= hi))
    out.push(`shot ${n} is ${s.seconds} s long; each shot is ${lo} to ${hi} s`);
  if (s.lookStart !== undefined && !Number.isFinite(s.lookStart))
    out.push(`shot ${n}: lookStart must be a number`);
  for (const t of s.tracks ?? []) {
    for (const k of ["start", "end"] as const)
      if (t[k] !== undefined && !Number.isFinite(t[k]))
        out.push(`shot ${n} track ${t.param}: ${k} must be a number`);
    if (t.ease && !EASES.includes(t.ease))
      out.push(`shot ${n} track ${t.param}: no easing "${t.ease}"`);
    if (!Number.isFinite(t.from) || !Number.isFinite(t.to))
      out.push(`shot ${n} track ${t.param}: values must be numbers`);
  }
}

export function checkJoin(shots: Shot[], i: number, out: string[]): void {
  const s = shots[i]!, j = s.into, n = i + 1;
  if (j) {
    if (i === 0) out.push("the first shot has nothing to join into");
    else if (!TRANSITIONS.includes(j.kind))
      out.push(`shot ${n}: no transition "${j.kind}"`);
    else if (j.kind !== "cut" && !(j.seconds > 0 &&
      j.seconds <= LIMITS.maxJoinSeconds))
      out.push(`shot ${n}: a transition lasts over 0 to ` +
        `${LIMITS.maxJoinSeconds} s, not ${j.seconds}`);
  }
  const own = (a?: Shot) => a?.into && a.into.kind !== "cut" ?
    a.into.seconds : 0;
  const over = own(s) + own(shots[i + 1]);
  if (over > s.seconds - LIMITS.minVisibleSeconds)
    out.push(`shot ${n}: its joins overlap ${over} s of a ${s.seconds} s ` +
      `shot; leave ${LIMITS.minVisibleSeconds} s showing on its own`);
}

export function checkBudget(o: SequenceSpec, frames: number,
  out: string[]): void {
  const { fps } = LIMITS;
  if (!fps.includes(o.fps))
    out.push(`fps ${o.fps} is not offered; use one of ${fps.join(", ")}`);
  if (!FORMATS.includes(o.format))
    out.push(`format "${o.format}" is not offered; use mp4 or webm`);
  if (o.crf !== undefined && !(o.crf >= LIMITS.minCrf &&
    o.crf <= LIMITS.maxCrf))
    out.push(`crf ${o.crf} is outside ${LIMITS.minCrf} to ${LIMITS.maxCrf}`);
  const [w, h] = sizeOf(o.width, o.aspect);
  const mp = w * h * o.fps / 1e6;
  if (mp > LIMITS.maxMegapixelsPerSecond)
    out.push(`${w}x${h} at ${o.fps} fps is over the pixel budget ` +
      `(${Math.round(mp)} of ${LIMITS.maxMegapixelsPerSecond} megapixels a ` +
      `second); lower the width or the fps`);
  if (frames > LIMITS.maxTotalFrames)
    out.push(`${frames} frames is over the ${LIMITS.maxTotalFrames} ` +
      `frame limit; shorten the sequence or lower the fps`);
}
