// The runner: runs the task's agent against a model session, with
// only its own prompt, packs and tools, and records the run.
import { existsSync } from "node:fs";
import path from "node:path";
import { MarketingAgentRun, MarketingTask } from "@payroll/contract";
import { withUsage } from "../../../tools/lib/usage.mjs";
import {
  marketingGuard, marketingOk, marketingParse, marketingRefuse,
  type MarketingClock, type MarketingRunner,
} from "@payroll/marketing/marketing";
import { readAgentFile, type AgentFile } from "./definition";
import { PackAccess } from "./packs";
import { buildSystemPrompt, buildTaskMessage } from "./prompt";
import { scrub, scrubText } from "./scrub";
import { makeDispatch, nativeTools, sessionTools } from "./tools";
import type {
  ModelSession, RunEvent, RunLimits, RunSink, SessionEnd,
} from "./types";

/** What the caller gives the runner. */
export type RunnerConfig = {
  /** The repository root that holds `agents/` and `skills/`. */
  root: string; session: ModelSession; sink: RunSink;
  limits: RunLimits; clock: MarketingClock; ids: () => string;
  /** The jobs folder of the usage gateway (LEDGER 4la): every paid
   * call a run makes is metered under the task's job and step. */
  jobsRoot?: string;
};

const EPOCH = "1970-01-01T00:00:00.000Z";

function overLimit(e: SessionEnd, l: RunLimits, secs: number):
  string | undefined {
  if (e.turns > l.maxTurns) return `more than ${l.maxTurns} turns`;
  if (e.costMicros > l.maxCostMicros) return "past the cost limit";
  if (secs > l.maxSeconds) return `past ${l.maxSeconds} seconds`;
  return undefined;
}

function why(e: SessionEnd, l: RunLimits, secs: number, ok: boolean):
  string | undefined {
  const over = overLimit(e, l, secs);
  if (over) return `limit: ${over}`;
  if (e.reason === "max-turns") return `limit: ${l.maxTurns} turns`;
  if (e.reason === "max-cost") return "limit: cost";
  if (e.reason === "aborted") return `limit: ${l.maxSeconds} seconds`;
  if (e.reason === "error") return `model session: ${e.error ?? "failed"}`;
  return ok ? undefined : "the run did not finish";
}

/** Makes a runner that runs agents for real. */
export function createRunner(cfg: RunnerConfig): MarketingRunner {
  const stamp = async () => {
    const t = await cfg.clock.now();
    return t.ok ? t.instant : EPOCH;
  };
  const port: MarketingRunner = {
    run: async (client, { task, tools }) => {
      const p = marketingParse(MarketingTask, task, "invalid-input");
      if (!p.ok) return p;
      const t = p.value;
      if (t.client !== client) {
        return marketingRefuse("client-mismatch", "another client's task");
      }
      // An agent whose pack is not written has no definition either:
      // nothing stands in for it.
      if (!existsSync(path.join(cfg.root, "agents", t.agent, "agent.md"))
        && !existsSync(path.join(cfg.root, "skills", t.agent, "SKILL.md"))) {
        return marketingRefuse("unavailable", `The agent ${t.agent} has no `
          + "pack yet, so it does not run.");
      }
      let agent: AgentFile;
      try { agent = readAgentFile(cfg.root, t.agent); } catch {
        return marketingRefuse("unavailable", "the agent's file cannot "
          + "be read");
      }
      return marketingOk({ run: await one(cfg, stamp, agent, t, tools) });
    },
  };
  return marketingGuard(port, "unavailable");
}

async function one(cfg: RunnerConfig, stamp: () => Promise<string>,
  agent: AgentFile, t: MarketingTask,
  host: Parameters<MarketingRunner["run"]>[1]["tools"]):
  Promise<MarketingAgentRun> {
  const startedAt = await stamp();
  const t0 = Date.now();
  let chain: Promise<unknown> = Promise.resolve();
  const record = (e: RunEvent) => {
    chain = chain.then(() => cfg.sink.event(scrub(e))).catch(() => {});
  };
  const packs = new PackAccess(agent.packs);
  const system = buildSystemPrompt(agent);
  const first = buildTaskMessage(t);
  const tools = sessionTools(agent);
  const native = nativeTools(agent);
  record({ kind: "start", at: startedAt, system, task: first,
    model: agent.model, limits: cfg.limits, skills: packs.ids(),
    tools: [...tools.map((x) => x.name), ...native] });
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), cfg.limits.maxSeconds * 1000);
  const dispatch = makeDispatch({ agent, packs, host, record,
    now: () => new Date().toISOString() });
  let end: SessionEnd;
  try {
    end = await withUsage({ job: t.jobNumber, step: t.artifact,
      role: t.agent, root: cfg.jobsRoot }, () => cfg.session.run({
      system, first, model: agent.model,
      tools, native, limits: cfg.limits, signal: ctl.signal, dispatch,
      emit: (e) => {
        if (e.kind === "message") {
          record({ kind: "message", at: new Date().toISOString(),
            role: "assistant", text: e.text });
        } else if (e.kind === "init") {
          record({ kind: "message", at: new Date().toISOString(),
            role: "system", text: e.text });
        } else if (e.kind === "unreached") {
          record({ kind: "tool", at: new Date().toISOString(), id: 0,
            name: e.name, input: e.input, answer: e.answer,
            accepted: false, refusal: "refused by the client before the "
              + "host", ms: 0, images: [] });
        } else if (e.kind === "native") {
          record({ kind: "tool", at: new Date().toISOString(), id: 0,
            name: e.name, input: e.input, answer: e.answer,
            accepted: true, ms: 0, images: [] });
        } else if (e.turns > cfg.limits.maxTurns
          || e.costMicros > cfg.limits.maxCostMicros) ctl.abort();
      } }));
  } catch (e) {
    end = { reason: "error", turns: 0, costMicros: 0,
      usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
      error: e instanceof Error ? e.message : "threw" };
  }
  clearTimeout(timer);
  const secs = (Date.now() - t0) / 1000;
  const reason = why(end, cfg.limits, secs, end.reason === "finished");
  const endedAt = await stamp();
  record({ kind: "end", at: endedAt, state: reason ? "failed" : "done",
    reason: reason ?? "finished", turns: end.turns, usage: end.usage,
    costMicros: end.costMicros, packFilesRead: packs.filesRead(),
    seconds: secs });
  await chain;
  return MarketingAgentRun.parse({ id: cfg.ids(), client: t.client,
    task: t.id, agent: t.agent, model: agent.model.slice(0, 80),
    state: reason ? "failed" : "done", usage: end.usage,
    actualCost: end.costMicros, startedAt, endedAt,
    ...(reason ? { errorData: scrubText(reason).replace(/[^\x20-\x7e]/g,
      "?").slice(0, 400) } : {}) });
}
