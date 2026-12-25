// The shared timeline: frame counts per shot, where each shot starts in
// the output, and which shot a given moment belongs to.
import { filmSizeProblem } from "../../../org/film-sizes.mjs";
import { checkAspect, checkBudget, checkJoin, checkShot, checkWidth, LIMITS,
  sizeOf }
  from "./limits";
import type { Plan, SequenceSpec } from "./types";

export type Check = { ok: true; plan: Plan } | { ok: false; reasons: string[] };

export function planSequence(o: SequenceSpec): Plan {
  const [width, height] = sizeOf(o.width, o.aspect);
  let before = 0, joins = 0;
  const shots = o.shots.map((s, index) => {
    const frames = Math.max(1, Math.round(s.seconds * o.fps));
    const kind = index === 0 || !s.into ? "cut" : s.into.kind;
    const joinFrames = kind === "cut" ? 0 :
      Math.min(frames, Math.max(1, Math.round(s.into!.seconds * o.fps)));
    joins += joinFrames;
    const startFrame = before - joins;
    before += frames;
    return { index, frames, startFrame, joinFrames, kind };
  });
  const totalFrames = before - joins;
  return { width, height, fps: o.fps, format: o.format, shots, totalFrames,
    seconds: totalFrames / o.fps };
}

export function checkSpec(o: SequenceSpec,
  opt: { hasLook?: (id: string) => boolean } = {}): Check {
  const out: string[] = [];
  if (o.shots.length < 1) out.push("a sequence needs at least one shot");
  if (o.shots.length > LIMITS.maxShots)
    out.push(`${o.shots.length} shots is over the ${LIMITS.maxShots} shots ` +
      "limit");
  checkWidth(o.width, out);
  checkAspect(o.aspect, o.width, out);
  const big = filmSizeProblem(...sizeOf(o.width, o.aspect));
  if (big) out.push(big);
  o.shots.forEach((s, i) => { checkShot(s, i, out, opt.hasLook);
    checkJoin(o.shots, i, out); });
  const frames = o.shots.length ? planSequence(o).totalFrames : 0;
  checkBudget(o, frames, out);
  return out.length ? { ok: false, reasons: out } :
    { ok: true, plan: planSequence(o) };
}

// The shot that owns the frame at `seconds`, and how far into that
// shot it is. Inside a join the incoming shot owns the second half.
export function locate(plan: Plan, seconds: number):
  { index: number; localSeconds: number } {
  const f = Math.min(plan.totalFrames - 1,
    Math.max(0, Math.round(seconds * plan.fps)));
  let index = 0;
  for (const s of plan.shots) {
    const next = plan.shots[s.index + 1];
    const handOver = next ? next.startFrame + next.joinFrames / 2 : Infinity;
    if (f >= s.startFrame && f < handOver) { index = s.index; break; }
  }
  return { index, localSeconds: (f - plan.shots[index]!.startFrame) /
    plan.fps };
}
