// Chaining: a film longer than one take is planned as chained shots,
// each starting from the last frame of the one before; and a planned
// shot becomes a request sheet once its first frame's file is known.
import type { Sheet } from "./sheet";
import type { PlannedShot, ShotIn } from "./film-plan";

/** Splits one scene into chained takes no longer than `maxTake`
 * seconds; the first take starts clean, the rest chain. */
export function splitTakes(scene: ShotIn, maxTake: number): ShotIn[] {
  if (!(maxTake > 0)) throw new Error("a take must have a length");
  const n = Math.max(1, Math.ceil(scene.seconds / maxTake - 1e-9));
  const each = scene.seconds / n;
  return Array.from({ length: n }, (_, i) => ({ ...scene,
    id: n === 1 ? scene.id : `${scene.id}-t${i + 1}`, seconds: each,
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
  return { sheet: 1, kind: "video", purpose: "finished",
    prompt: `${p.prompt}${notes}`.slice(0, 30_000),
    ...(refs.length ? { references: refs } : {}),
    job: p.identities.length ? "character-across-shots" : "film-from-still" };
}
