// A model session that goes through the knowledge door (LEDGER 4sk):
// each call is metered by the usage gateway, which assembles the
// role's knowledge packs and rules and refuses the call when any is
// missing; the text it hands over is added to the call's system
// prompt, and the usage line records what the call carried. The caller
// names its job, step and role with `withUsage`.
import { gatedCommand } from "../../../tools/lib/usage.mjs";
import type { ModelSession } from "./types";

export type DoorSessionSpec = { model?: string; estimateUsd: number };

/** `inner`, with every run carrying the door's knowledge and rules. */
export function doorSession(inner: ModelSession,
  spec: DoorSessionSpec): ModelSession {
  return { run: async (r) => {
    let end!: Awaited<ReturnType<ModelSession["run"]>>;
    await gatedCommand({ provider: "anthropic", model: spec.model ?? r.model,
      estimateUsd: spec.estimateUsd }, async (k) => {
      end = await inner.run({ ...r,
        system: `${r.system}\n\n${k.text}` });
      return { costUsd: end.costMicros / 1e6, units: {
        tokensIn: end.usage.inputTokens + end.usage.cachedTokens,
        tokensOut: end.usage.outputTokens } };
    });
    return end;
  } };
}
