// The runner: runs the task's agent against a model session, with
// only its own prompt, packs and tools, and records the run.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  MARKETING_LIFECYCLE, MarketingAgentRun, MarketingTask,
} from "@payroll/contract";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { modelReader, type AskModel } from "./sorter";
import { documentActions, judging } from "../../../tools/lib/actions.mjs";
import {
  marketingGuard, marketingOk, marketingParse, marketingRefuse,
  marketingRuledBeside, type MarketingClock, type MarketingRunner,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { lifecycleOf } from "../../../tools/lib/gen-loop-lifecycle.mjs";
import { Budget, costFlag } from "./budget";
import { readAgentFile, type AgentFile } from "./definition";
import { Knowledge } from "./knowledge";
import { STRICT_STEPS, searchBlock }
  from "../../../tools/lib/search-gate.mjs";
import { scopeFor } from "../../../tools/lib/knowledge-meta.mjs";
import { resolve } from "../../../tools/lib/pool-packs.mjs";
import { packsInScope } from "./pack-scope";
import { PackAccess } from "./packs";
import { stepPreload, type ArtifactInfo } from "./preload";
import { asData, buildSystemPrompt } from "./prompt";
import { buildFirstMessage } from "./standards";
import { scrub, scrubText } from "./scrub";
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
  /** Set by every host that runs real orders: a making or reviewing
   * step stops when the knowledge search cannot run in full. */
  strictSearch?: boolean;
  /** The model that chooses passages by meaning; a host whose sessions
   * are real (strictSearch) has one by default. */
  reader?: AskModel;
  /** Where the talks are on file: a task whose talk was ruled is run
   * with the ruling and the refused work whole beside it. */
  talks?: MarketingStoreOps;
  /** The repository root that holds `agents/` and `skills/`. */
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
   * of them for a task: the agent opens only the packs that serve them
   * (LEDGER 4on). Unset or empty, a run is refused: no fallback. */
  services?: readonly string[]
    | ((t: MarketingTask) => Promise<readonly string[]>);
  /** The services whose pool the call carries (LEDGER 4tz), when they
   * are not the job's: a council sitting, which may open every pack,
   * carries the rules once and the pool of the service in question
   * only. Unset, the job's services. `[]` is refused by the door. */
  doorServices?: readonly string[];
  /** The generation loop's config (a test's own); else org/gen-loop.json. */
  loop?: unknown;
  /** The order's job number and run folder of this step, by which an
   * owner's one-step lift of the hold is matched (4ym). Unset, held. */
  liftStep?: { jobNumber: string; runsDir: string };
  /** Text put before the first message of every run (the pool segments
   * of the job, LEDGER 4ty, 4tz): not in the cached system prefix. */
  preamble?: string;
  /** Told the loop record of each run (LEDGER 4ty). */
  onLoop?: (record: unknown) => void;
};

const sharedBlock = (text?: string): string => text
  ? `\n\n## Material shared by every agent of this client\n\n${asData(
    "client", text)}\n` : "";

const EPOCH = "1970-01-01T00:00:00.000Z";

function overLimit(e: SessionEnd, l: RunLimits, secs: number):
  string | undefined {
  if (e.turns > l.maxTurns) return `more than ${l.maxTurns} turns`;
  if (secs > l.maxSeconds) return `past ${l.maxSeconds} seconds`;
  return undefined;
}

/** The session for a model: `claude-*` the Claude one (LEDGER 4na, 4nb:
 * every seat that reasons is Claude). Any other name, a Gemini one
 * included, is refused, never run on a guess. */
export function sessionFor(model: string, cfg: RunnerConfig): ModelSession {
  if (/^claude-/.test(model)) return cfg.session;
  throw new Error(`no model session for the model "${model}"`);
}

function artifactInfo(root: string, id: string): ArtifactInfo | undefined {
  try {
    const all = JSON.parse(readFileSync(path.join(root, "org",
      "artifacts.json"), "utf8")) as { artifacts: { id: string;
      name: string; stage: string }[] };
    return all.artifacts.find((a) => a.id === id);
  } catch { return undefined; }
}

function why(e: SessionEnd, l: RunLimits, secs: number, ok: boolean,
  stop?: string): string | undefined {
  if (stop) return stop;
  const over = overLimit(e, l, secs);
  if (over) return `limit: ${over}`;
  if (e.reason === "max-turns") return `limit: ${l.maxTurns} turns`;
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
      let services: readonly string[] = [];
      try {
        services = typeof cfg.services === "function"
          ? await cfg.services(t) : cfg.services ?? [];
        agent = { ...agent, packs: packsInScope(cfg.root, agent.id,
          agent.packs, services) };
      } catch (e) {
        // a service the job names but the map does not know is a failed
        // run with its reason, not a unit retried every minute for ever
        // (LEDGER 4tz); a job that names none waits, as it always did
        return marketingRefuse(services.length ? "pool-refused"
          : "unavailable", "the job's services do not "
          + `give the agent its packs: ${e instanceof Error ? e.message
            : "failed"}`);
      }
      // the lifecycle form of the loop (LEDGER 4ty): the pool segments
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
      agent = { ...agent, model: lc.modelFor(agent.model) };
      const run = await one({ ...cfg, preamble: lc.block }, stamp, agent, t,
        tools, services);
      cfg.onLoop?.(lc.record({ ok: run.state === "done",
        model: run.model }));
      return marketingOk({ run });
    },
  };
  return marketingGuard(port, "unavailable");
}

// One rerank score cache a job: its maker and its reviewers share it.
const ORDER_CACHES = new Map<string, Map<string, number>>();
function orderCache(job: string): Map<string, number> {
  if (!ORDER_CACHES.has(job) && ORDER_CACHES.size >= 50) {
    ORDER_CACHES.delete(ORDER_CACHES.keys().next().value as string);
  }
  const c = ORDER_CACHES.get(job) ?? new Map<string, number>();
  ORDER_CACHES.set(job, c);
  return c;
}

/** The search filter a task gives: its job's pool services, the
 * segments of its step kind, and the channel and asset kind its
 * artifact names. */
function scopeOf(services: readonly string[], t: MarketingTask) {
  return scopeFor({ services: resolve([...services]),
    artifact: t.artifact, step: t.step });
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
  const record = (e: RunEvent) => {
    chain = chain.then(() => cfg.sink.event(scrub(e))).catch(() => {
      lost = true;
    });
  };
  const packs = new PackAccess(agent.packs, agent.body);
  const know = new Knowledge(cfg.root, agent.packs, agent.body,
    orderCache(t.jobNumber ?? t.id));
  know.setScope(scopeOf(services, t));
  const reader = cfg.reader ?? (cfg.strictSearch ? modelReader()
    : undefined);
  if (reader) know.readWith(reader);
  know.setStepContext({ artifact: t.artifact,
    name: artifactInfo(cfg.root, t.artifact)?.name ?? "", step: t.step,
    sector: t.sector ?? "" });
  const system = buildSystemPrompt(agent) + sharedBlock(cfg.shared);
  const ruled = cfg.talks ? await marketingRuledBeside(cfg.talks, t) : "";
  const first = `${cfg.preamble ? `${cfg.preamble}\n\n` : ""}${
    buildFirstMessage(cfg.root, t, stepPreload(know, t,
      artifactInfo(cfg.root, t.artifact)))}${
    ruled ? `\n\n${asData("the talk on file", ruled)}` : ""}${
    await answersOf(cfg, t)}`;
  const only = toolNamesFor(cfg.root, agent.id, t);
  const tools = sessionTools(agent, only);
  // a talk turn reaches no paid search either
  const native = loopOf(t) === "talk-turn" ? [] : nativeTools(agent);
  const budget = new Budget(cfg.limits, agent.model, system.length
    + first.length + JSON.stringify(tools).length);
  record({ kind: "start", at: startedAt, system, task: first,
    model: agent.model, limits: cfg.limits, skills: packs.ids(),
    tools: [...tools.map((x) => x.name), ...native] });
  const ctl = new AbortController();
  // the first limit to stop a run is the one it is reported as ended by
  let stop: string | undefined;
  // a real making or reviewing step needs the full search (4vc)
  if (cfg.strictSearch && STRICT_STEPS.includes(t.step)) {
    const weak = searchBlock(cfg.root);
    if (weak) stop = `knowledge search: ${weak}`;
    know.requireFull((why) => {
      stop ??= `knowledge search: ${why}`;
      ctl.abort();
    });
  }
  const timer = setTimeout(() => {
    stop ??= `limit: ${cfg.limits.maxSeconds} seconds`;
    ctl.abort();
  }, cfg.limits.maxSeconds * 1000);
  const inner = makeDispatch({ agent, packs, knowledge: know, host, record,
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
    if (stop) throw new Error(stop);
    const session = sessionFor(agent.model, cfg);
    end = await withUsage({ job: t.jobNumber, step: t.artifact,
      role: t.agent, root: cfg.jobsRoot, ...(reader ? { reader } : {}),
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
          if (e.turns > cfg.limits.maxTurns) {
            stop ??= `limit: ${cfg.limits.maxTurns} turns`;
            ctl.abort();
          }
        }
      } }));
  } catch (e) {
    end = { reason: "error", turns: 0, costMicros: 0,
      usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
      error: e instanceof Error ? e.message : "threw" };
  }
  clearTimeout(timer);
  const secs = (Date.now() - t0) / 1000;
  if (stop) end = { ...end, costMicros: Math.max(end.costMicros,
    budget.spentMicros()), usage: end.usage };
  const reason = why(end, cfg.limits, secs, end.reason === "finished", stop);
  const endedAt = await stamp();
  const flag = costFlag(budget.expectedMicros(), end.costMicros, end.turns,
    end.usage, end.cacheWriteTokens ?? 0);
  record({ kind: "end", at: endedAt, state: reason ? "failed" : "done",
    ...(Number.isFinite(budget.expectedMicros())
      ? { expectedCostMicros: budget.expectedMicros() } : {}),
    ...(flag ? { costFlag: flag } : {}),
    reason: reason ?? "finished", turns: end.turns, usage: end.usage,
    costMicros: end.costMicros, cacheReadTokens: end.usage.cachedTokens,
    cacheWriteTokens: end.cacheWriteTokens ?? 0,
    ...(end.batch ? { batch: true as const } : {}),
    packFilesRead: packs.filesRead(), knowledgeHits: know.filesHit(),
    knowledgeSections: know.sectionsHit(),
    ...(know.rerank ? { knowledgeRerank: know.rerank } : {}),
    ...(know.dense ? { knowledgeDense: know.dense } : {}),
    seconds: secs });
  await chain;
  if (!lost) await end.recorded?.().catch(() => {});
  return MarketingAgentRun.parse({ id: cfg.ids(), client: t.client,
    task: t.id, agent: t.agent, model: agent.model.slice(0, 80),
    state: reason ? "failed" : "done", usage: { inputTokens:
      end.usage.inputTokens, outputTokens: end.usage.outputTokens,
      cachedTokens: end.usage.cachedTokens },
    actualCost: end.costMicros, startedAt, endedAt,
    ...(reason ? { errorData: scrubText(reason).replace(/[^\x20-\x7e]/g,
      "?") } : {}) });
}
