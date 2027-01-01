// The runner: runs the task's agent against a model session, with
// only its own prompt and tools, and records the run.
import { longWatch, past, type LongRun } from "./long-run";
import { endFault } from "../../../tools/lib/seat-silence.mjs";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  MARKETING_LIFECYCLE, MarketingAgentRun, MarketingTask,
} from "@payroll/contract";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { documentActions, judging } from "../../../tools/lib/actions.mjs";
import {
  marketingGuard, marketingOk, marketingParse, marketingRefuse,
  marketingRuledBeside, type MarketingClock, type MarketingRunner,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { lifecycleOf } from "../../../tools/lib/gen-loop-lifecycle.mjs";
import { Budget, costFlag } from "./budget";
import { readAgentFile, type AgentFile } from "./definition";
import { asData, buildSystemPrompt } from "./prompt";
import {
  marketingAsRuling, marketingModelNow,
} from "@payroll/contract/ruling";
import { buildFirstMessage } from "./standards";
import { scrub, scrubText } from "./scrub";
import { saidOf } from "./said";
import { toolNamesFor, loopOf } from "./subsets";
import { makeDispatch, nativeTools, sessionTools } from "./tools";
import type {
  ModelSession, RunEvent, RunLimits, RunSink, SessionEnd,
} from "./types";

/** A step marked not live whose run is one request, with no tool to
 * answer (LEDGER 4ma): it may wait, so it may go through the batch. */
export function marketingBatchable(artifact: string, tools: number,
  native: number): boolean {
  const row = (MARKETING_LIFECYCLE as Record<string,
    { notLive?: true }>)[artifact];
  return row?.notLive === true && tools === 0 && native === 0;
}

/** What the caller gives the runner. */
export type RunnerConfig = {
  /** Where the talks are on file: a task whose talk was ruled is run
   * with the ruling and the refused work whole beside it. */
  talks?: MarketingStoreOps;
  /** The repository root that holds `agents/` and `org/`. */
  root: string; session: ModelSession; sink: RunSink;
  /** Client material every agent of the client shares (brand source,
   * business read, signed brief). It joins the system prompt, so it
   * is in the cached prefix, the same bytes on every turn and run. */
  shared?: string;
  limits: RunLimits; clock: MarketingClock; ids: () => string;
  /** The jobs folder of the usage gateway (LEDGER 4la): every paid
   * call a run makes is metered under the task's job and step. */
  jobsRoot?: string;
  /** The client's own confirmed answers this task's seat reads; the
   * host gives `storedAnswers`. */
  answers?: (t: MarketingTask) => Promise<string>;
  /** The services of the job (`org/services.json` ids), or a lookup
   * of them for a task (LEDGER 4on). */
  services?: readonly string[]
    | ((t: MarketingTask) => Promise<readonly string[]>);
  /** The services whose pool the call carries (LEDGER 4tz), when they
   * are not the job's: a council sitting carries the rules once and the
   * pool of the service in question
   * only. Unset, the job's services. `[]` is refused by the door. */
  doorServices?: readonly string[];
  /** The generation loop's config (a test's own); else org/gen-loop.json. */
  loop?: unknown;
  /** The order's job number and run folder of this step, by which an
   * owner's one-step lift of the hold is matched (4ym). Unset, held. */
  liftStep?: { jobNumber: string; runsDir: string };
  /** Text put before the first message of every run (the owner's rules
   * of the job, LEDGER 4ty, 5dt): not in the cached system prefix. */
  preamble?: string;
  /** Told once of a run past an hour or two hundred turns. */
  onLong?: (a: LongRun) => void;
  /** Told the loop record of each run (LEDGER 4ty). */
  onLoop?: (record: unknown) => void;
};

const sharedBlock = (text?: string): string => text
  ? `\n\n## Material shared by every agent of this client\n\n${asData(
    "client", text)}\n` : "";

const EPOCH = "1970-01-01T00:00:00.000Z";

/** The session for a model: `claude-*` the Claude one (LEDGER 4na, 4nb:
 * every seat that reasons is Claude). Any other name, a Gemini one
 * included, is refused, never run on a guess. */
export function sessionFor(model: string, cfg: RunnerConfig): ModelSession {
  if (/^claude-/.test(model)) return cfg.session;
  throw new Error(`no model session for the model "${model}"`);
}

function why(e: SessionEnd, ok: boolean): string | undefined {
  if (e.reason === "aborted") return "the run was stopped";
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
      // no definition, no run: nothing stands in for it
      if (!existsSync(path.join(cfg.root, "agents", t.agent, "agent.md"))) {
        return marketingRefuse("unavailable", `The agent ${t.agent} has no `
          + "definition yet, so it does not run.");
      }
      let agent: AgentFile;
      try { agent = readAgentFile(cfg.root, t.agent); } catch {
        return marketingRefuse("unavailable", "the agent's file cannot "
          + "be read");
      }
      let services: readonly string[] = [];
      try {
        services = typeof cfg.services === "function"
          ? await cfg.services(t) : cfg.services ?? [];
      } catch (e) {
        // a service the job names but the map does not know is a failed
        // run with its reason, not a unit retried every minute for ever
        // (LEDGER 4tz); a job that names none waits, as it always did
        return marketingRefuse("unavailable", "the job's services are "
          + `not known: ${e instanceof Error ? e.message : "failed"}`);
      }
      // the lifecycle form of the loop (LEDGER 4ty): the owner's rules
      // join the shared block, a maker runs on Sonnet, a signer on Opus,
      // and while the owner's hold (4ua) stands no sign-off runs
      let lc: ReturnType<typeof lifecycleOf>;
      try {
        lc = lifecycleOf({ kind: t.step, artifact: t.artifact,
          agent: t.agent, version: t.version,
          jobNumber: cfg.liftStep?.jobNumber ?? t.jobNumber ?? t.id,
          runsDir: cfg.liftStep?.runsDir },
        { loop: cfg.loop }, [...services]);
      } catch (e) {
        // not "unavailable": the unit would be retried every minute for
        // ever; a refused pool is a failed run, with its reason (4tz)
        return marketingRefuse("pool-refused", e instanceof Error
          ? e.message : "the pool refused the job");
      }
      if (lc.held) {
        return marketingRefuse("unavailable", "review held (4ua): the "
          + "document waits for its review, nothing is signed off");
      }
      // a task that asks a ruling goes out, whole, as a ruling (5dh)
      const asked = <T>(work: () => T) => t.ruling
        ? marketingAsRuling(work) : work();
      agent = { ...agent,
        model: asked(() => marketingModelNow(lc.modelFor(agent.model))) };
      const run = await asked(() => one({ ...cfg, preamble: lc.block },
        stamp, agent, t, tools, services));
      cfg.onLoop?.(lc.record({ ok: run.state === "done",
        model: run.model }));
      return marketingOk({ run });
    },
  };
  return marketingGuard(port, "unavailable");
}

const answersOf = async (cfg: RunnerConfig, t: MarketingTask) => {
  const said = await cfg.answers?.(t);
  return said ? `\n\n${said}` : "";
};

async function one(cfg: RunnerConfig, stamp: () => Promise<string>,
  agent: AgentFile, t: MarketingTask,
  host: Parameters<MarketingRunner["run"]>[1]["tools"],
  services: readonly string[] = []): Promise<MarketingAgentRun> {
  const startedAt = await stamp();
  const t0 = Date.now();
  let chain: Promise<unknown> = Promise.resolve();
  let lost = false;
  let last = "";
  const record = (e: RunEvent) => {
    chain = chain.then(() => cfg.sink.event(scrub(e))).catch(() => {
      lost = true;
    });
  };
  const system = buildSystemPrompt(agent) + sharedBlock(cfg.shared);
  const ruled = cfg.talks ? await marketingRuledBeside(cfg.talks, t) : "";
  const first = `${cfg.preamble ? `${cfg.preamble}\n\n` : ""}${
    buildFirstMessage(cfg.root, t)}${
    ruled ? `\n\n${asData("the talk on file", ruled)}` : ""}${
    await answersOf(cfg, t)}`;
  const only = toolNamesFor(cfg.root, agent.id, t);
  const tools = sessionTools(agent, only);
  // a talk turn reaches no paid search either
  const native = loopOf(t) === "talk-turn" ? [] : nativeTools(agent);
  const budget = new Budget(cfg.limits, agent.model, system.length
    + first.length + JSON.stringify(tools).length);
  record({ kind: "start", at: startedAt, system, task: first,
    model: agent.model, limits: cfg.limits,
    tools: [...tools.map((x) => x.name), ...native] });
  const ctl = new AbortController();
  const long = longWatch({ client: t.client, run: t.id,
    jobNumber: t.jobNumber, agent: t.agent }, cfg.onLong);
  const inner = makeDispatch({ agent, host, record,
    only, now: () => new Date().toISOString() });
  // between turns: what the next turn carries is noted; no money cap
  // stops a Claude run (LEDGER 4ui)
  const dispatch: typeof inner = async (name, input) => {
    const reply = await inner(name, input);
    budget.carry(reply.text.length);
    return reply;
  };
  let end: SessionEnd;
  try {
    const session = sessionFor(agent.model, cfg);
    end = await withUsage({ job: t.jobNumber, step: t.artifact,
      role: t.agent, root: cfg.jobsRoot,
      services: [...(cfg.doorServices ?? services)],
      kind: t.step,
      // a document step opens what its artifact opens (4zn)
      actions: documentActions(t.artifact, {
        judge: judging({ stepKind: t.step, step: t.step }) }),
    }, () => session.run({
      system, first, model: agent.model,
      tools, native, limits: cfg.limits, signal: ctl.signal, dispatch,
      // what was asked and answered for this task is found by it
      runKey: t.id,
      ...(marketingBatchable(t.artifact, tools.length, native.length)
        ? { batch: true as const } : {}),
      emit: (e) => {
        if (e.kind === "message") {
          long.said(e.text);
          last = e.text;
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
        } else if (e.kind === "turn") {
          budget.turn(e.usage);
          const spent = Math.max(e.costMicros, budget.spentMicros());
          long.turn(e.turns, spent);
          record({ kind: "turn", at: new Date().toISOString(),
            turns: e.turns, usage: e.usage, costMicros: spent,
            client: t.client, task: t.id, began: startedAt });
        }
      } }));
  } catch (e) {
    end = { reason: "error", turns: 0, costMicros: 0,
      usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
      error: e instanceof Error ? e.message : "threw" };
  }
  long.done();
  const secs = (Date.now() - t0) / 1000;
  const reason = why(end, end.reason === "finished");
  const over = past(end.turns, secs, cfg.limits);
  const endedAt = await stamp();
  const flag = costFlag(budget.expectedMicros(), end.costMicros, end.turns,
    end.usage, end.cacheWriteTokens ?? 0);
  record({ kind: "end", at: endedAt, state: reason ? "failed" : "done",
    ...(Number.isFinite(budget.expectedMicros())
      ? { expectedCostMicros: budget.expectedMicros() } : {}),
    ...(flag ? { costFlag: flag } : {}), ...(over ? { long: over } : {}),
    reason: reason ?? "finished", turns: end.turns, usage: end.usage,
    costMicros: end.costMicros, cacheReadTokens: end.usage.cachedTokens,
    cacheWriteTokens: end.cacheWriteTokens ?? 0,
    ...(end.batch ? { batch: true as const } : {}),
    seconds: secs });
  await chain;
  if (!lost) await end.recorded?.().catch(() => {});
  // a seat not reached is no run: the fault goes on to who keeps the clock
  const unheard = endFault(end);
  if (unheard) throw unheard;
  return MarketingAgentRun.parse({ id: cfg.ids(), client: t.client,
    task: t.id, agent: t.agent, model: agent.model.slice(0, 80),
    state: reason ? "failed" : "done", usage: { inputTokens:
      end.usage.inputTokens, outputTokens: end.usage.outputTokens,
      cachedTokens: end.usage.cachedTokens },
    actualCost: end.costMicros, startedAt, endedAt,
    ...(reason ? { errorData: scrubText(reason).replace(/[^\x20-\x7e]/g,
      "?") } : {}), ...saidOf(t, last) });
}
