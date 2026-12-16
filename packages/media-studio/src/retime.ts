// The film re-times itself to the voice. When a voice-over is replaced
// (English to Arabic, or a new take), each scene, caption and sound
// event moves to the line of the script it belongs to. A composition
// says which line a clip follows in a top-level `anchors` (clip id to
// line id) and which a sound event follows in its own `line`; the
// studio never sees `anchors` (see `withoutAnchors`).
import {
  keepClips, keepTimed, moveClips, moveJoins,
} from "./retime-apply";
import { isObj, plan, type Obj } from "./retime-plan";
import { moveSounds } from "./retime-sound";
import type {
  LineTiming, RetimeChange, RetimeResult,
} from "./retime-types";

export {
  MAX_HOLD_SECONDS, MIN_HOLD_SECONDS, TAIL_SECONDS,
} from "./retime-plan";
export type {
  LineTiming, RetimeChange, RetimeResult,
} from "./retime-types";

const refuse = (...refusals: string[]): RetimeResult =>
  ({ ok: false, refusals });

/** Re-times a composition to the new voice. The input is not changed.
 * A line with no timing, a scene the voice cannot fit inside the hold
 * limits, or a sound that falls outside the film is refused by name,
 * and nothing is returned but the reasons. */
export function retime(composition: Obj, timings: LineTiming[]):
RetimeResult {
  const canvas = isObj(composition.canvas) ? composition.canvas : {};
  const fps = Number(canvas.fps ?? 30);
  const frames = Number(canvas.frames);
  if (!(fps > 0) || !(frames > 0)) {
    return refuse("the composition has no canvas with fps and frames");
  }
  const cues = composition.cues;
  if (Array.isArray(cues) && cues.length > 0) {
    return refuse("the composition has composed cues, which carry no line: "
      + "re-time its soundEvents instead");
  }
  const made = plan(composition, timings, fps);
  if ("refusals" in made) return refuse(...made.refusals);
  const next = structuredClone(composition);
  const newFrames = made.wins[made.wins.length - 1]?.end ?? frames;
  const report: RetimeChange[] = [];
  const byClip = moveClips(next, made.wins, report);
  keepClips(next, byClip, frames, newFrames, report);
  moveJoins(next, byClip, newFrames, report);
  keepTimed(next, report);
  const bad = moveSounds(next, made.wins, fps, newFrames, report);
  if (bad.length > 0) return refuse(...bad);
  next.canvas = { ...canvas, frames: newFrames };
  report.unshift({ kind: "film", id: "canvas", before: `${frames} frames`,
    after: `${newFrames} frames` });
  return { ok: true, composition: next, report };
}

/** A composition's JSON without its `anchors`, which the studio does
 * not know; anything that is not a composition object comes back as it
 * was. */
export function withoutAnchors(source: string): string {
  let raw: unknown;
  try { raw = JSON.parse(source); } catch { return source; }
  if (!isObj(raw) || !("anchors" in raw)) return source;
  const { anchors: _anchors, ...rest } = raw;
  return JSON.stringify(rest);
}
