// The handler of the kind `agent-run`: the unit's payload is a task;
// the runner (the runner's port) runs it. What a run may take from the
// vendor and spend is stated before it starts (the plan), taken from
// the shared counters, and settled by what the run really used.
import type { MarketingRunner } from "@payroll/marketing/marketing";
import type { MarketingTask } from "@payroll/contract";
import type { Handler, Need, Outcome, Plan, RunContext } from "./execute";
import type { Unit } from "./types";

/** What one run may take, by the setting it was planned with. */
export type RunPlan = {
  vendor: string; keyId: string;
  requests: number; inputTokens: number; outputTokens: number;
  costCeilingMicros: number;
};

/** The runner for a unit, given the way to ask for more, and the tool
 * host for the client; the host decides what each is. */
export type AgentRunDeps = {
  plan(u: Unit): RunPlan;
  runner(u: Unit, more: (n: Need) => Promise<boolean>): MarketingRunner;
  tools(u: Unit): Parameters<MarketingRunner["run"]>[1]["tools"];
};

const need = (p: RunPlan): Need => ({ vendor: p.vendor, keyId: p.keyId,
  want: { requests: p.requests, "input-tokens": p.inputTokens,
    "output-tokens": p.outputTokens } });

/** The handler for runs of agents. */
export function agentRunHandler(d: AgentRunDeps): Handler {
  return {
    plan: (u): Plan => ({ needs: [need(d.plan(u))],
      costCeilingMicros: d.plan(u).costCeilingMicros }),
    run: async (u: Unit, ctx: RunContext): Promise<Outcome> => {
      const task = (u.payload as { task: MarketingTask }).task;
      const r = await d.runner(u, ctx.more).run(u.client,
        { task, tools: d.tools(u) });
      if (!r.ok) return { ok: false, cause: `${r.code}: ${r.message}`,
        retryable: r.code === "unavailable" };
      const run = r.run;
      const used = { requests: 1,
        "input-tokens": run.usage.inputTokens,
        "output-tokens": run.usage.outputTokens };
      if (run.state === "failed") return { ok: false, retryable: true,
        costMicros: run.actualCost, cause: run.errorData ?? "failed" };
      return { ok: true, result: { run: run.id }, costMicros:
        run.actualCost, used: [used] };
    },
  };
}
