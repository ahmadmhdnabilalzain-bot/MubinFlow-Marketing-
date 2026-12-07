// A change to a clip, shown before and after, by the Blender engine:
// each side is the clip alone, finished by Blender.
import path from "node:path";
import type { FinishingEngine } from "./finishing";
import { only, tryChange, type Change } from "./review";
import type { Clip, Timeline } from "./timeline";

export function blenderChange(engine: FinishingEngine, t: Timeline,
  e: { base: string; work: string }, clip: string, patch: Partial<Clip>,
  whole: Timeline): Promise<Change> {
  return tryChange(t, e.base, e.work, clip, patch, whole, 4,
    async (tl, c, base, dir) => {
      const r = await engine.render(only(tl, c), { base, mode: "final",
        work: path.join(dir, `blender-${c.id}-${Math.abs(hash(c))}`) });
      if (!r.ok || !r.file) throw new Error(r.ok ? "no file"
        : r.refusals.map((x) => x.message).join("; "));
      return r.file;
    });
}

const hash = (c: Clip): number => [...JSON.stringify(c)].reduce(
  (h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7);
