// A batch of steps taken side by side. The steps are already open and
// so do not wait on each other; the batch only keeps apart those that
// would touch one thing: two steps of one piece, or two that spend.
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingWalkEnv } from "./orchestrator-walk";
import type { MarketingWalk } from "./orchestrator";
import type { MarketingView } from "./orchestrator-facts";
import {
  marketingAll, marketingExecuteStep, marketingPrepareStep,
  type MarketingReady,
} from "./orchestrator-run";

/** Side by side when no option says: four. */
export const MARKETING_PARALLEL_DEFAULT = 4;

/** The bound, as a whole number of at least one. */
export function marketingParallelOf(n: number | undefined): number {
  const v = n === undefined ? MARKETING_PARALLEL_DEFAULT : Math.floor(n);
  return Number.isFinite(v) && v >= 1 ? v : 1;
}

// Reviewers of one document are side by side by design; any other step
// of one piece and document identity waits for the next batch.
const identity = (s: MarketingStep) => s.kind === "review" ? undefined
  : `${s.key ?? "-"}|${s.artifact}`;

/** A step's name among those resting: the same work by the same seat. */
const restOf = (s: MarketingStep) =>
  JSON.stringify([s.kind, s.key, s.artifact, s.by]);

/** What a batch came to. */
export type Taken = "went" | "none" | "bound";

/** Prepares up to the bound's worth of steps, one by one, then runs
 * them together and waits for all. */
export async function marketingTakeBatch(e: MarketingWalkEnv,
  view: MarketingView, todo: readonly MarketingStep[], w: MarketingWalk,
  batch: number, resting = new Set<string>()): Promise<Taken> {
  const most = marketingParallelOf(e.options.parallel);
  const limit = e.options.maxRuns ?? 100;
  const ready: MarketingReady[] = [];
  const seen = new Set<string>();
  const taken: string[] = [];
  let bound = false;
  for (const step of todo) {
    if (ready.length >= most) break;
    // not reached or not begun this walk: the next walk asks it again
    if (resting.has(restOf(step))) continue;
    const id = identity(step);
    if (id !== undefined && seen.has(id)) continue;
    const r = await marketingPrepareStep(e.ports, e.deps, view, step, w,
      limit, e.options.retries ?? 1, ready.length,
      e.options.quietBound === true, e.options.periodRuns);
    if (r === "bound") { bound = true; break; }
    if (r === "stopped") continue;
    if (r.paid && ready.some((x) => x.paid)) continue;
    if (id !== undefined) seen.add(id);
    ready.push(r);
    taken.push(restOf(step));
  }
  if (bound) w.boundReached = true;
  const ended = await marketingAll(ready.map((r) => marketingExecuteStep(
    e.ports, e.deps, r, w, batch)));
  // runs only placed, none ended: nothing changed for another batch
  if (ready.length > 0 && !bound) {
    ended.forEach((x, n) => {
      if (x === "not-started") resting.add(taken[n]!);
    });
    return ended.some((x) => x !== "pending") ? "went" : "none";
  }
  return bound ? "bound" : "none";
}
