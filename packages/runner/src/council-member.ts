// Council members on Claude. Rounds 1 to 3 go through the runner: the
// member is one of the agency's own agents (`agents/<id>/agent.md`),
// so its packs are reachable by `read`, and the intake and the notes
// reach it through the one tool a host answers (`artifact_read`), the
// way work reaches an agent in a client job. Its last message is its
// answer. The blind bench is a plain question with no packs: a judge
// that holds none of the agency's habits.
import { keptAnswer } from "./kept-answer";
import { marketingModelNow } from "@payroll/contract/ruling";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { query } from "@anthropic-ai/claude-agent-sdk";
import { heardFrom } from "../../../tools/lib/seat-silence.mjs";
import {
  marketingDayPeriodKey, type MarketingAgentId, type MarketingTask,
} from "@payroll/contract";
import {
  MARKETING_COUNCIL_PREFACE, MARKETING_COUNCIL_TASK_MAX,
  marketingCouncilQuestionAt, marketingOk, marketingRefuse,
  type MarketingClock,
  type MarketingCouncilAnswer, type MarketingCouncilAsk,
  type MarketingCouncilMember, type MarketingToolHost,
} from "@payroll/marketing/marketing";
import ceilings from
  "../../../org/council-claude-limits.json" with { type: "json" };
import { CACHE_ENV, claudeUnits, runUnits, sdkSystem }
  from "../../../tools/lib/prompt-cache.mjs";
import { PIN_ENV, pinned, takenFrom }
  from "../../../tools/lib/claude-pair.mjs";
import { cleanEnv } from "./env";
import { heldStart }
  from "../../../tools/lib/no-live-model.mjs";
import { serviceIds } from "./pack-scope";
import { createRunner } from "./runner";
import { sdkSession } from "./sdk-session";
import type { ModelSession, RunEvent } from "./types";

export type MarketingClaudeMemberConfig = {
  id: string; agent: MarketingAgentId; model: string; root: string;
  client: string; clock: MarketingClock; ids: () => string;
  maxTurns: number; maxCostUsd: number; maxSeconds: number;
  exe?: string;
  /** The service the sitting is for (LEDGER 4tz): the door carries its
   * pool, not every service's. None: the door refuses the sitting. */
  service?: string;
  /** Hold each ask to the limits of its phase and model in
   * org/council-claude-limits.json, not to `maxTurns`/`maxSeconds`. */
  perPhaseLimits?: boolean;
  /** Told every event of a run, to be filed with the council's. */
  onEvent?: (member: string, e: RunEvent) => void;
};

/** What a Claude ask of this phase may cost: the measured ceiling of
 * org/council-claude-limits.json (measured on Sonnet; an Opus seat is
 * held to it times `opusFactor`, the price ratio), else the seat's own
 * `maxCostUsd`. */
const perPhase: Record<string, { ceilingUsd: number }> = ceilings.perPhaseUsd;
export const askCeilingUsd = (c: { maxCostUsd: number; model?: string },
  phase: string, own?: number) => own ?? (perPhase[phase]?.ceilingUsd
  ?? c.maxCostUsd) * (/opus/i.test(c.model ?? "") ? ceilings.opusFactor : 1);

/** What a Claude ask is expected to cost, in micro-dollars: the figure
 * above, kept as an expectation only (LEDGER 4ui): no cost limit stops
 * the ask; one over its expectation by half is flagged. The turns and
 * the time stay limited. */
const askLimitMicros = (c: { maxCostUsd: number; model?: string },
  phase: string, own?: number): number =>
  Math.round(askCeilingUsd(c, phase, own) * 1e6);


/** The wall-clock and turn limits of an ask: by phase and model from
 * org/council-claude-limits.json (the one place of them), else the
 * seat's own. An Opus seat has its own, longer, seconds. */
type Timing = { sonnetSeconds: number; opusSeconds: number; turns: number };
const timing: Record<string, Timing> = ceilings.timing.perPhase;
export const askLimits = (c: { maxTurns: number; maxSeconds: number;
  model?: string; perPhaseLimits?: boolean }, phase: string):
  { maxTurns: number; maxSeconds: number } => {
  const t = timing[phase];
  if (!c.perPhaseLimits || t === undefined) {
    return { maxTurns: c.maxTurns, maxSeconds: c.maxSeconds };
  }
  return { maxTurns: t.turns, maxSeconds: /opus/i.test(c.model ?? "")
    ? t.opusSeconds : t.sonnetSeconds };
};

/** A session that runs the member's model whatever the agent file
 * names: the file is the agent's, the model is the council's seat. */
const sit = (model: string, signal: AbortSignal, exe?: string,
  held = ""): ModelSession => ({ run: (r) => sdkSession(exe).run({ ...r,
  model, system: seatSystem(held, r.system),
  signal: AbortSignal.any([r.signal, signal]) }) });

/** The seat's system prompt: the council's own system text with the
 * door's knowledge (`held`), first, the same bytes on every ask of the
 * seat so the cache holds (LEDGER 4ut, 4vb), then the agent's file.
 * What is here is not served again by `host`. */
export const seatSystem = (held: string, agent: string): string =>
  held === "" ? agent : `${held}\n\n${agent}`;

/** The agent's answer: the last of its messages that holds a JSON
 * object (it may say more after the object, in a later message), else
 * its last message. */
export const lastMessage = (events: RunEvent[]): string => {
  const said = events.flatMap((e) => e.kind === "message"
    && e.role === "assistant" ? [e.text] : []);
  const held = said.filter((t) => /\{\s*"/.test(t));
  return held.at(-1) ?? said.at(-1) ?? "";
};

const PAGE = 20_000;

/** The packet in pages a tool answer can carry whole: a longer answer
 * is saved to a file the agent cannot open. */
export function pages(packet: string): string[] {
  const out: string[] = [];
  for (let at = 0; at < packet.length; at += PAGE) {
    out.push(packet.slice(at, at + PAGE));
  }
  return out.length === 0 ? [""] : out;
}

/** A host that answers `artifact_read` with the council's data (the
 * system text is in the seat's system prompt, not here), a page at a
 * time by `cursor`, and a `task_update` with a bare yes.
 * Nothing else is given to a council member. */
export function host(packet: string): MarketingToolHost {
  const all = pages(packet);
  return { call: async (name, input) => {
    if (name === "task_update") return marketingOk({ output: { ok: true } });
    if (name !== "artifact_read") {
      return marketingRefuse("refused", `the council gives no ${name}`);
    }
    const raw = (input as { cursor?: unknown } | null)?.cursor;
    const at = typeof raw === "number" && raw >= 1 ? Math.floor(raw) : 0;
    const page = all[at];
    if (page === undefined) {
      return marketingRefuse("refused", "there is no such page");
    }
    return marketingOk({ output: { facts: page, page: at + 1,
      pages: all.length, ...(at + 1 < all.length ? { cursor: at + 1,
        next: `page ${at + 2} of ${all.length}: call artifact_read again `
          + `with cursor ${at + 1}` } : { next: "that was the last page" })
    } });
  } };
}

/** Splits the council's prompt into the part the agent reads from the
 * host (the data) and the question it is given as its task. */
export function split(prompt: string): { data: string; todo: string } {
  const at = marketingCouncilQuestionAt(prompt);
  return at < 0 ? { data: "", todo: prompt }
    : { data: prompt.slice(0, at), todo: prompt.slice(at) };
}

/** A tool-free seat's answer: kept once the council can read it. */
function plain(c: MarketingClaudeMemberConfig,
  a: MarketingCouncilAsk): Promise<MarketingCouncilAnswer> {
  return keptAnswer({ client: c.client, seat: c.id, model: c.model,
    phase: a.phase, system: a.system, prompt: a.prompt },
  () => asked(c, a), (got) => a.takes?.(got) ?? false);
}

async function asked(c: MarketingClaudeMemberConfig,
  a: MarketingCouncilAsk): Promise<MarketingCouncilAnswer> {
  pinned(c.model);
  const home = mkdtempSync(path.join(tmpdir(), "council-home-"));
  let text = "";
  let cost = 0;
  let units = claudeUnits({});
  const ctl = abortOn(a.signal);
  const hang = setTimeout(() => ctl.abort(),
    askLimits(c, a.phase).maxSeconds * 1000);
  try {
    const env = cleanEnv(process.env, { HOME: home, CLAUDE_CONFIG_DIR: home,
      ...CACHE_ENV, ...PIN_ENV });
    const model = marketingModelNow(c.model);
    const q = query({ prompt: a.prompt, options: { model,
      systemPrompt: sdkSystem(a.system), tools: [], maxTurns: 1,
      permissionMode: "dontAsk", settingSources: [],
      persistSession: false, skills: [], agents: {}, cwd: home,
      settings: { disableBundledSkills: true },
      abortController: ctl,
      env,
      ...(c.exe ? { pathToClaudeCodeExecutable: c.exe } : {}),
      ...heldStart(c.exe, env) } });
    for await (const m of heardFrom(q, ctl)) {
      const x = m as Record<string, any>;
      if (x["type"] === "result" && x["subtype"] === "success") {
        takenFrom(model, Object.keys(x["modelUsage"] ?? {}));
        text = String(x["result"] ?? "");
        cost = Number(x["total_cost_usd"] ?? 0);
        units = claudeUnits(x["usage"]);
      }
    }
  } finally {
    clearTimeout(hang);
    rmSync(home, { recursive: true, force: true });
  }
  if (text === "") throw new Error(`${c.id}: no answer`);
  return { text, costUsd: cost, units } as MarketingCouncilAnswer;
}

const abortOn = (s: AbortSignal) => {
  const ctl = new AbortController();
  s.addEventListener("abort", () => ctl.abort(), { once: true });
  return ctl;
};

export const PREFACE = MARKETING_COUNCIL_PREFACE;
/** The most a task holds, preface and question together. */
export const TASK_MAX = MARKETING_COUNCIL_TASK_MAX;

/** The council's question as a task for the agent. A question too long
 * for a task is an error, never cut short. */
function council(c: MarketingClaudeMemberConfig, todo: string,
  a: MarketingCouncilAsk, period: string, at: string): MarketingTask {
  const text = `${PREFACE}\n\n${todo}`;
  if (text.length > TASK_MAX) throw new Error(`${c.id}: the question is `
    + `${text.length} characters, a task holds ${TASK_MAX}`);
  return { id: c.ids(), client: c.client, agent: c.agent,
    artifact: "consult", step: "loop-council", todo: text,
    builtFrom: [], period, version: 1, state: "running", createdAt: at };
}

/** A Claude council member over one of the agency's agents. */
export function marketingClaudeCouncilMember(
  c: MarketingClaudeMemberConfig): MarketingCouncilMember {
  return {
    id: c.id, vendor: "anthropic", model: c.model, readsPacks: true,
    /** Each ask is its own session: a fresh member is the same seat. */
    renew: () => marketingClaudeCouncilMember(c),
    /** An ask is held to the ceiling measured for its phase. */
    worstAskUsd: (phase) => askCeilingUsd(c, phase),
    async ask(a: MarketingCouncilAsk): Promise<MarketingCouncilAnswer> {
      if (a.signal.aborted) throw new Error("the council ran out of time");
      if (a.phase === "bench" || a.phase === "distinct") return plain(c, a);
      const events: RunEvent[] = [];
      const { data, todo } = split(a.prompt);
      // The seat's one session answers for every model an agent file
      // names: the file is the agent's, the model is the seat's.
      const seat = sit(c.model, a.signal, c.exe, a.system);
      // a sitting is the agency's own work, in no job: every service
      const runner = createRunner({ root: c.root, clock: c.clock,
        services: serviceIds(c.root),
        doorServices: c.service ? [c.service] : [],
        ids: c.ids, session: seat,
        sink: { event: (e) => { events.push(e); c.onEvent?.(c.id, e); } },
        limits: { ...askLimits(c, a.phase),
          maxCostMicros: askLimitMicros(c, a.phase, a.maxCostUsd) } });
      const now = await c.clock.now();
      if (!now.ok) throw new Error(`${c.id}: no clock`);
      // a council sitting is in no plan's period: it is filed under its day
      const period = marketingDayPeriodKey(now.instant);
      const tools = host(data);
      const r = await runner.run(c.client, { tools,
        task: council(c, todo, a, period, now.instant) });
      if (!r.ok) throw new Error(r.message);
      const end = events.find((e) => e.kind === "end");
      if (r.run.state !== "done") throw new Error(`${c.id}: the run `
        + `ended as ${r.run.state}: ${r.run.errorData ?? "no reason"}`);
      return { text: lastMessage(events),
        costUsd: end?.kind === "end" ? end.costMicros / 1e6 : 0,
        filesRead: end?.kind === "end" ? end.packFilesRead : [],
        ...(end?.kind === "end" ? { units: runUnits(end.usage) } : {}),
      } as MarketingCouncilAnswer;
    },
  };
}
