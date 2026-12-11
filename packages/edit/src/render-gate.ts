// The free checks every render path runs before it spends anything:
// the narration receipt, the files, and the ranges against the files.
// `renderTimeline`, the Blender engine and the Resolve engine all go
// through this one gate, so no engine renders a film the others would
// refuse.
import { checkNarration, type NarrationTiming } from "./narration-join-check";
import { checkRanges, sources, type Ctx, type Refused, type RenderOptions }
  from "./render";
import type { Timeline } from "./timeline";

export type Gated = { ctx: Ctx; voices: NarrationTiming[] };

/** The checks, in order; the first to fail refuses in plain words. */
export async function gateRender(t: Timeline, o: RenderOptions):
Promise<Gated | Refused> {
  const nar = o.narration ? checkNarration(t, o.narration) : null;
  if (nar && !nar.ok) return nar;
  const ctx = await sources(t, o.base);
  if ("ok" in ctx) return ctx;
  const bad = checkRanges(t, ctx.infos);
  if (bad.length) return { ok: false, refusals: bad };
  return { ctx, voices: nar?.ok ? nar.timing : [] };
}
