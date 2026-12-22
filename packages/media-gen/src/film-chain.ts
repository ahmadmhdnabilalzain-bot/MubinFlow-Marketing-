// Chaining: a film longer than one take is planned as chained shots,
// each starting from the last frame of the one before; and a planned
// shot becomes a request sheet once its first frame's file is known.
import type { Sheet } from "./sheet";
import type { PlannedShot, ShotIn } from "./film-plan";
import { RULES_TABLE } from "./rules-data";

/** The most a request sheet's prompt holds (`sheet.ts`). */
const SHEET_PROMPT_MAX = 30_000;

/** What a model's rule table allows for one take's length. */
export type TakeLimits = { min: number; max: number;
  only?: readonly number[] };

/** The length limits of a model's mode in the rule table, or null
 * when the table holds none (an unknown model, or a mode with no
 * duration rule). */
export function takeLimits(model: string, mode: string): TakeLimits | null {
  const d = RULES_TABLE.find((m) => m.id === model)?.modes[mode]?.duration;
  return d ? { min: d.min, max: d.max,
    ...(d.only ? { only: d.only } : {}) } : null;
}

/** A chained take. `trim` is the length the edit keeps when the take
 * was lengthened to reach the model's minimum: the film makes
 * `seconds`, the edit cuts it back to `trim`. */
export type FilmTake = ShotIn & { trim?: number };

const EPS = 1e-9;

/** The seconds a model is asked for, for a wanted length: never below
 * the minimum, and moved up to the next allowed value in a closed set. */
function ask(want: number, lim: TakeLimits): number {
  const up = Math.max(want, lim.min);
  if (!lim.only) return up;
  return lim.only.find((v) => v >= up - EPS) ?? Math.max(...lim.only);
}

/** Joins pieces: the largest count not above `n` whose takes all fit
 * the model's lengths; `n` itself when none does (the takes are then
 * lengthened and trimmed). */
function fewerTakes(sec: number, n: number, lim: TakeLimits): number {
  for (let k = n; k >= 1; k -= 1) {
    const each = sec / k;
    if (each >= lim.min - EPS && each <= lim.max + EPS) return k;
  }
  return n;
}

/** Splits one scene into chained takes no longer than `maxTake`
 * seconds (and the model's own longest); the first take starts clean,
 * the rest chain. With `limits`, no take falls below the model's
 * minimum: short pieces are joined into fewer takes, and a take still
 * too short is lengthened and marked `trim` so the edit cuts it back. */
export function splitTakes(scene: ShotIn, maxTake: number,
  limits?: TakeLimits): FilmTake[] {
  if (!(maxTake > 0)) throw new Error("a take must have a length");
  const top = limits ? Math.min(maxTake, limits.max) : maxTake;
  if (limits && limits.min > top + EPS) throw new Error(
    `the shortest take (${limits.min} s) is above the longest (${top} s)`);
  let n = Math.max(1, Math.ceil(scene.seconds / top - EPS));
  if (limits) n = fewerTakes(scene.seconds, n, limits);
  const want = scene.seconds / n;
  const each = limits ? ask(want, limits) : want;
  const trim = each > want + EPS ? want : undefined;
  return Array.from({ length: n }, (_, i) => ({ ...scene,
    id: n === 1 ? scene.id : `${scene.id}-t${i + 1}`, seconds: each,
    ...(trim !== undefined ? { trim } : {}),
    chain: i === 0 ? scene.chain === true : true }));
}

/** The request sheet for a planned shot. `firstFrame` is the stored
 * last frame of the shot it chains from; it is required when the shot
 * chains and is refused otherwise. */
export function toSheet(p: PlannedShot, firstFrame?: string):
Sheet | string {
  if (p.firstFrameOf !== null && firstFrame === undefined) {
    return `shot "${p.id}" needs the last frame of "${p.firstFrameOf}"`;
  }
  if (p.firstFrameOf === null && firstFrame !== undefined) {
    return `shot "${p.id}" does not chain; no first frame is taken`;
  }
  const refs = p.references.map((r) => ({ file: r.file, role: r.role }));
  if (firstFrame !== undefined) {
    refs.push({ file: firstFrame, role: "first-frame" });
  }
  const notes = p.looks.length ? ` ${p.looks.join("; ")}.` : "";
  const prompt = `${p.prompt}${notes}`;
  if (prompt.length > SHEET_PROMPT_MAX) {
    return `shot "${p.id}": the prompt with its looks is over `
      + `${SHEET_PROMPT_MAX} characters; shorten it`;
  }
  return { sheet: 1, kind: "video", purpose: "finished", prompt,
    ...(refs.length ? { references: refs } : {}),
    job: p.identities.length ? "character-across-shots" : "film-from-still" };
}
