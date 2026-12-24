// A model session that goes through the knowledge door (LEDGER 4sk):
// each call is metered by the usage gateway, which assembles the
// role's knowledge packs and rules and refuses the call when any is
// missing; the text it hands over is added to the call's system
// prompt, and the usage line records what the call carried. The caller
// names its job, step and role with `withUsage`.
import { runUnits, systemWith } from "../../../tools/lib/prompt-cache.mjs";
import { gatedCommand } from "../../../tools/lib/usage.mjs";
import { guideless } from "../../../tools/lib/guideless.mjs";
import { barless } from "../../../tools/lib/sector-bar-door.mjs";
import type { ModelSession } from "./types";

/** The system text of a call with the door's knowledge: the stable
 * rules first (so a call can cache them), the call's own system, then
 * the agent's pack list. */
export const knowledgeSystem = (system: string,
  k: { prefix: string; tail: string; order?: string;
    passageBlock?: string }): string =>
  systemWith(k, system);

/** The call's own message with this call's passages in front: the only
 * per-call part of the door's text, so it rides after the cached system
 * (LEDGER 4tz). */
export const knowledgeMessage = (text: string,
  k: { passageBlock?: string; guides?: string }): string =>
  [k.passageBlock, k.guides, text].filter(Boolean).join("\n\n");

export type DoorSessionSpec = { model?: string; estimateUsd: number;
  actions?: string[] };

/** `inner`, with every run carrying the door's knowledge and rules. */
export function doorSession(inner: ModelSession,
  spec: DoorSessionSpec): ModelSession {
  return { run: async (r) => {
    let end!: Awaited<ReturnType<ModelSession["run"]>>;
    await gatedCommand({ provider: "anthropic", model: spec.model ?? r.model,
      query: r.first, estimateUsd: spec.estimateUsd,
      actions: spec.actions }, async (k) => {
      // the sector bar's point lines are taken off the messages (5af)
      const said: string[] = [];
      end = await barless(guideless(inner), said).run({ ...r,
        system: knowledgeSystem(r.system, k),
        first: knowledgeMessage(r.first, k) });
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
  } };
}
