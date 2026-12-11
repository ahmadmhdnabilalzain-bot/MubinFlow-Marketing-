// The stranger test: every check, then the result.
import type { ModelSession, RunLimits } from "@payroll/marketing-runner";
import { sizeSvg } from "@payroll/marketing-vector-kit";
import { confusionCheck } from "./confusion";
import { GENERIC_MARKS, type Generic } from "./generic";
import { guideCheck } from "./guide-run";
import type { Guide, Layout } from "./guide";
import { readBackCheck, type ReadBack } from "./readback";
import { silhouetteCheck } from "./silhouette";
import { worst, type Brief, type Check, type StrangerResult } from "./types";
import { DEFAULT_LIMITS, runViewers, viewersCheck } from "./viewers";

export type Options = {
  svg: string; brief: Brief;
  /** Model session for the blind viewers and the guide task. */
  session?: ModelSession; model?: string; limits?: RunLimits;
  readBack?: ReadBack; viewers?: number;
  guide?: { guide: Guide; layouts: Layout[] };
  comparison?: Generic[];
};

const NOT_RUN = (id: Check["id"], title: string, why: string): Check =>
  ({ id, title, verdict: "unsure", summary: why, evidence: null });

async function modelChecks(o: Options): Promise<{ checks: Check[];
  cost: number }> {
  const { session, model = "unset", svg, brief } = o;
  const limits = o.limits ?? DEFAULT_LIMITS, n = o.viewers ?? 5;
  if (!session) {
    return { cost: 0, checks: [
      NOT_RUN("viewers", "Blind viewers", "no model session was given"),
      NOT_RUN("guide", "Blind guide task",
        "no model session was given")] };
  }
  const runs = await runViewers(svg, brief, session, model, n, limits);
  const checks = [viewersCheck(runs, brief, n)];
  let cost = runs.reduce((s, r) => s + r.costMicros, 0);
  if (!o.guide) {
    checks.push(NOT_RUN("guide", "Blind guide task", "no guide was given"));
  } else {
    const { w, h } = sizeSvg(svg);
    const g = await guideCheck(session, model, limits, o.guide.guide,
      o.guide.layouts, w / h);
    checks.push(g.check); cost += g.costMicros;
  }
  return { checks, cost };
}

/** Runs the whole test on one mark. */
export async function strangerTest(o: Options): Promise<StrangerResult> {
  const checks: Check[] = [await silhouetteCheck(o.svg),
    await confusionCheck(o.svg, o.comparison ?? GENERIC_MARKS),
    await readBackCheck(o.svg, o.brief, o.readBack)];
  const m = await modelChecks(o);
  const all = [...checks, ...m.checks];
  return { verdict: worst(all.map((c) => c.verdict)), name: o.brief.name,
    checks: all, costMicros: m.cost };
}
