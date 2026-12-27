// A model session that goes through the knowledge door (LEDGER 4sk):
// each call is metered by the usage gateway, which assembles the
// role's knowledge packs and rules and refuses the call when any is
// missing; the text it hands over is added to the call's system
// prompt, and the usage line records what the call carried. The caller
// names its job, step and role with `withUsage`.
import { marketingModelNow } from "@payroll/contract/ruling";
import { messageOf, runUnits, systemWith }
  from "../../../tools/lib/prompt-cache.mjs";
import { gatedCommand, usageContext, withUsage }
  from "../../../tools/lib/usage.mjs";
import { guideless } from "../../../tools/lib/guideless.mjs";
import { barless } from "../../../tools/lib/sector-bar-door.mjs";
import { leadCache } from "../../../tools/lib/cache-lead.mjs";
import { OUTSIDER } from "../../../tools/lib/outsider-door.mjs";
import { sdkSession } from "./sdk-session";
import { priced } from "./model-cost";
import type { ModelSession } from "./types";

/** The system text of a call with the door's knowledge: the rules,
 * the step's guides, the call's own system, then the pack list. */
export const knowledgeSystem = (system: string,
  k: { prefix: string; tail: string; order?: string; guides?: string;
    barBlock?: string; stepGuides?: boolean;
    passageBlock?: string }): string => systemWith(k, system);

/** The call's own message with this task's passages in front. */
export const knowledgeMessage = (text: string,
  k: { passageBlock?: string; taskPassages?: string; guides?: string;
    stepGuides?: boolean }): string =>
  messageOf(text, k);

export type DoorSessionSpec = { model?: string; estimateUsd: number;
  actions?: string[];
  /** The seat of the call, where the caller's own context names none. */
  role?: string };

/** `inner`, with every run carrying the door's knowledge and rules. */
export function doorSession(inner: ModelSession,
  spec: DoorSessionSpec): ModelSession {
  // the caller's own job, step and role stand; `spec.role` only fills
  const seated = <T>(fn: () => Promise<T>): Promise<T> =>
    spec.role === undefined || usageContext().role !== undefined ? fn()
      : withUsage({ ...usageContext(), role: spec.role }, fn);
  return { run: async (r) => seated(async () => {
    let end!: Awaited<ReturnType<ModelSession["run"]>>;
    await gatedCommand({ provider: "anthropic",
      model: marketingModelNow(spec.model ?? r.model), query: r.first,
      estimateUsd: priced(marketingModelNow(spec.model ?? r.model),
        spec.estimateUsd),
      actions: spec.actions }, async (k) => {
      // the sector bar's point lines are taken off the messages (5af)
      const said: string[] = [];
      const system = knowledgeSystem(r.system, k);
      const model = marketingModelNow(spec.model ?? r.model);
      end = await leadCache([k.prefix, system], model, (started) =>
        barless(guideless(inner), said).run({ ...r, model, system, started,
          first: knowledgeMessage(r.first, k) }));
      // `images`: the pictures the call carried (fix-seat-sees)
      // `wrote`: a loop seat's work is in its tool inputs, not its answer
      const { followed, wrote } = end as { followed?: string;
        wrote?: string };
      return { costUsd: end.costMicros / 1e6, followed, wrote,
        barSaid: said.join("\n"),
        units: { ...runUnits(end.usage),
        images: r.firstImages?.length ?? 0 } };
    });
    return end;
  }) };
}

/** `inner` for someone outside the agency (a practice client, a judge of
 * the practice talks): metered like any call, handed no knowledge. The
 * gateway allows it only in a practice job (outsider-door.mjs). */
export function outsiderSession(inner: ModelSession = sdkSession(),
  estimateUsd = 0.3): ModelSession {
  return { run: async (r) => {
    let end!: Awaited<ReturnType<ModelSession["run"]>>;
    const system = `${OUTSIDER}\n\n${r.system}`;
    await gatedCommand({ provider: "anthropic",
      model: marketingModelNow(r.model),
      query: r.first, estimateUsd, outsider: { system } }, async () => {
      end = await inner.run({ ...r, system,
        model: marketingModelNow(r.model) });
      return { costUsd: end.costMicros / 1e6,
        units: runUnits(end.usage) };
    });
    return end;
  } };
}
