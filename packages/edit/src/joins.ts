// The join between two clips, set by name. The kinds are the studio's
// own (its registry), so a name that is not there is refused with the
// list instead of failing at the render.
import { MARKETING_STUDIO_JOINS } from "@payroll/marketing-studio";
import { timelineSchema, videoTrack, type Clip, type Timeline }
  from "./timeline";

/** The join kinds the studio can draw. */
export const joinKinds = (): string[] =>
  Object.keys(MARKETING_STUDIO_JOINS).sort();

/** What the join itself says against this length (each kind has a
 * window of frames in which it reads well). */
function refusals(t: Timeline, kind: string, seconds: number): string[] {
  const def = MARKETING_STUDIO_JOINS[kind];
  const { width, height, fps } = t.canvas;
  const frames = Math.round(seconds * fps);
  try {
    return def?.check?.({ ...def.meta.example.props }, { fps, frames,
      canvas: { width, height, fps, frames },
      safe: { top: 0, bottom: 0, left: 0, right: 0 } }) ?? [];
  } catch {
    return [];
  }
}

/** Sets the join from the clip before into clip `id`, or takes it off
 * with `kind` null. The first clip has nothing before it. */
export function setJoin(t: Timeline, id: string, kind: string | null,
  seconds = 0.5): Timeline {
  const next = structuredClone(t);
  const cs = (videoTrack(next)?.items ?? []) as Clip[];
  const i = cs.findIndex((c) => c.id === id);
  const c = cs[i];
  if (!c) throw new Error(`no clip "${id}"`);
  if (kind === null) delete c.join;
  else {
    if (i === 0) throw new Error("the first clip has no clip before it");
    if (!joinKinds().includes(kind)) {
      throw new Error(`no join "${kind}"; the studio has: `
        + joinKinds().join(", "));
    }
    const why = refusals(t, kind, seconds);
    if (why.length) throw new Error(`join "${kind}": ${why.join("; ")}`);
    c.join = { kind, seconds, props: {} };
  }
  return timelineSchema.parse(next);
}
