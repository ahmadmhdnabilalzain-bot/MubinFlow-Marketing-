// What a round trip must keep. The "interchange view" of a timeline is
// what the forms carry: for each clip its source, in and out (in
// frames), speed, the join named, and the grade as CDL values; and the
// look's name. Two timelines with the same view are the same edit to
// a professional program.
import { toCdl, type Cdl } from "./cdl";
import { layout } from "./layout";
import type { Timeline } from "./timeline";

export type ViewClip = { id: string; source: string; inFrame: number;
  outFrame: number; speed: number; join: { kind: string;
    frames: number } | null; cdl: Cdl | null };

export type View = { fps: number; clips: ViewClip[];
  look: string | null };

const NEUTRAL = JSON.stringify(toCdl({ exposure: 0, temperature: 0,
  tint: 0, contrast: 1, saturation: 1, lift: [0, 0, 0], gamma: 1,
  gain: [1, 1, 1] }));

/** The view of a timeline. */
export function viewOf(t: Timeline): View {
  const fps = t.canvas.fps;
  const src = new Map(t.sources.map((s) => [s.id, s.path]));
  const clips = layout(t).map((p) => {
    const c = p.clip;
    const cdl = c.grade ? toCdl(c.grade) : null;
    return { id: c.id, source: src.get(c.source) ?? "",
      inFrame: Math.round(c.in * fps), outFrame: Math.round(c.out * fps),
      speed: c.speed, join: p.joinFrames > 0 && c.join
        ? { kind: c.join.kind, frames: p.joinFrames } : null,
      cdl: cdl && JSON.stringify(cdl) !== NEUTRAL ? cdl : null };
  });
  return { fps, clips, look: t.look ? t.look.lut : null };
}

/** The same view, kept to what a form carries (the EDL has no join
 * names beyond "dissolve" and no contrast). */
export const sameView = (a: View, b: View): boolean =>
  JSON.stringify(a) === JSON.stringify(b);
