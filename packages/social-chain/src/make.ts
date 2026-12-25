// Steps 7 to 10: the plan the study moved, the media spec with its
// takes, the cost sheet and the cost line of the price step. The price
// itself is the owner's fixed price, never worked out from cost (4ml).
import { BeatsRefused, packageFault, planMix, planPackage, total }
  from "@payroll/marketing-package-plan";
import { coverShot, costMonth, costText, outputFor, planShots }
  from "@payroll/marketing-spec-cost";
import { KINDS } from "./bars";
import { studyFindings } from "./findings";
import type { BarsOutput, ChainInput, ChainSeams, PlanOutput,
  PriceOutput, SpecOutput, Step } from "./types";

const stop = <T>(step: "plan" | "spec" | "cost", reason: string):
  Step<T> => ({ ok: false, stopped: true, step, reason });

/** Steps 7 and 8: the mix moved by the study, then every piece written.
 * A kind with nothing to compare with cannot have a bar: stop. */
export async function makePlan(b: BarsOutput, topics: string[],
  i: ChainInput, s: ChainSeams): Promise<Step<PlanOutput>> {
  const unsold = packageFault(i.pkg);
  if (unsold) return stop("plan", unsold);
  const findings = studyFindings(b);
  const mix = planMix(i.pkg, findings);
  const bare = KINDS.filter((k) => mix[k] > 0
    && b.counts[k].client + b.counts[k].rivals === 0);
  if (bare.length) return stop("plan", `no ${bare.join(" or ")} pieces `
    + "in the study: there is no bar to beat for what the plan needs");
  try {
    const stories = i.stories ?? 0;
    const specs = await planPackage(i.pkg, s.writer, findings, topics,
      i.languages, stories);
    if (specs.length !== total(mix) + stories) return stop("plan",
      `the plan holds ${specs.length} pieces, the mix ${total(mix)}`
      + ` and ${stories} stories`);
    return { ok: true, stopped: false, step: "plan",
      value: { findings, mix, specs } };
  } catch (e) {
    if (e instanceof BeatsRefused) return stop("plan", e.message);
    throw e;
  }
}

/** Step 9: shots and takes of every piece, at the network's best size. */
export function makeSpec(p: PlanOutput, s: ChainSeams): SpecOutput {
  const o = outputFor(s.settings.network, s.settings.clientAsked4k);
  return { pieces: p.specs.map((spec) => {
    const shots = planShots(spec, Math.min(o.width, o.height));
    return { id: spec.id, shots,
      takes: shots.map((x) => coverShot(x, s.settings.rate)) };
  }) };
}

/** Step 10: the cost sheet and the cost to show beside the owner's
 * fixed price, from the specs of step 7. */
export function makeCost(p: PlanOutput, s: ChainSeams) {
  const cost = costMonth(p.specs, s.settings);
  const price: PriceOutput = { costAedMicros: cost.costAedMicros,
    floor: cost.floor, text: costText(cost.costAedMicros, cost.floor) };
  return { cost, price };
}
