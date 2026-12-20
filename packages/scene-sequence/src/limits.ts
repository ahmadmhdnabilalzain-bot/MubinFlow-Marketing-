// What a sequence may ask for. Every refusal says why, in words a
// maker can act on.
import { EASES, TRANSITIONS } from "./types";
import type { SequenceSpec, Shot } from "./types";

export const LIMITS = {
  minWidth: 320, maxWidth: 3840,
  fps: [12, 15, 24, 30, 60, 120],
  maxShots: 12, minShotSeconds: 0.5, maxShotSeconds: 15,
  maxJoinSeconds: 3, minVisibleSeconds: 0.25,
  minCrf: 12, maxCrf: 40, maxTotalFrames: 3600,
  // Megapixels drawn a second (width x height x fps): 4K at 60 fps
  // is the most the software renderer is asked for.
  maxMegapixelsPerSecond: 500,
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

export function checkShot(s: Shot, i: number, out: string[],
  hasLook?: (id: string) => boolean): void {
  const n = i + 1, { minShotSeconds: lo, maxShotSeconds: hi } = LIMITS;
  if (hasLook && !hasLook(s.look)) out.push(`no such look: ${s.look}`);
  if (!(s.seconds >= lo && s.seconds <= hi))
    out.push(`shot ${n} is ${s.seconds} s long; each shot is ${lo} to ${hi} s`);
  for (const t of s.tracks ?? []) {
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
      `second); lower the width to 1920 for 120 fps`);
  if (frames > LIMITS.maxTotalFrames)
    out.push(`${frames} frames is over the ${LIMITS.maxTotalFrames} ` +
      `frame limit; shorten the sequence or lower the fps`);
}
