// A runner with no model: it plays a list of tool calls against the
// tool host and reports the run, with the usage and cost the script
// states.
import {
  MarketingAgentRun, MarketingTask, type MarketingToolName,
} from "@payroll/contract";
import {
  marketingGuard, marketingOk, marketingParse, marketingRefuse,
  type MarketingClock,
  type MarketingRunner,
} from "../ports";

/** One scripted tool call. */
export type MarketingScriptedCall = {
  tool: MarketingToolName; input: unknown;
};

/** What an agent does on a task: calls, then usage and cost. */
export type MarketingScript = {
  calls: MarketingScriptedCall[];
  usage?: { inputTokens: number; outputTokens: number;
    cachedTokens: number };
  actualCost?: number;
  /** Words said beside the calls. */
  saidData?: string;
};

/** Makes a runner that plays `scriptFor(task)`; none is a refusal. */
export function marketingScriptedRunner(deps: {
  clock: MarketingClock; ids: () => string;
  scriptFor: (task: MarketingTask) => MarketingScript | undefined;
}): MarketingRunner {
  const stamp = async () => {
    const t = await deps.clock.now();
    return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
  };
  const port: MarketingRunner = {
    run: async (client, { task, tools }) => {
      const p = marketingParse(MarketingTask, task, "invalid-input");
      if (!p.ok) return p;
      if (p.value.client !== client) {
        return marketingRefuse("client-mismatch", "another client's task");
      }
      const script = deps.scriptFor(p.value);
      if (!script) return marketingRefuse("no-script", "nothing scripted");
      const startedAt = await stamp();
      let errorData: string | undefined;
      for (const c of script.calls) {
        const r = await tools.call(c.tool, c.input);
        if (!r.ok) { errorData = `${c.tool} refused: ${r.code}`; break; }
      }
      const run = MarketingAgentRun.parse({
        id: deps.ids(), client, task: p.value.id, agent: p.value.agent,
        model: "scripted", state: errorData ? "failed" : "done",
        usage: script.usage
          ?? { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
        actualCost: script.actualCost ?? 0, startedAt,
        endedAt: await stamp(),
        ...(errorData ? { errorData } : {}),
        ...(script.saidData ? { saidData: script.saidData } : {}),
      });
      return marketingOk({ run });
    },
  };
  return marketingGuard(port, "invalid-input");
}
