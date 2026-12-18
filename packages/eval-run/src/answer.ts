// Runs one scenario through the product's agent: its own file, the
// runner, its packs through `read`, and the recording host.
import { readFileSync } from "node:fs";
import path from "node:path";
import { MarketingTask } from "@payroll/contract";
import type { MarketingClock } from "@payroll/marketing/marketing";
import {
  createRunner, serviceIds, type ModelSession, type RunEvent, type RunLimits,
} from "@payroll/marketing-runner";
import { recordingHost, type Action } from "./host";
import type { Scenario } from "./pack";

/** What one run of one scenario gave. */
export type Answered = {
  model: string; state: "done" | "failed"; reason: string; turns: number;
  seconds: number; costMicros: number; answer: string; shape:
  "document" | "words" | "none"; actions: Action[]; packFilesRead: string[];
};

const clock: MarketingClock = {
  now: async () => ({ ok: true, instant: new Date().toISOString() }),
  localDate: async () => ({ ok: true,
    date: new Date().toISOString().slice(0, 10) }) };

/** The artifacts an agent produces, from `org/artifacts.json`. */
export function artifactsOf(root: string, agent: string): string[] {
  const j = JSON.parse(readFileSync(path.join(root, "org",
    "artifacts.json"), "utf8")) as { artifacts: { id: string;
    producer: string }[] };
  return j.artifacts.filter((a) => a.producer === agent)
    .map((a) => a.id);
}

/** The task the product would hand the agent for this scenario. */
export function taskFor(root: string, agent: string, s: Scenario,
  id: string): MarketingTask {
  const own = artifactsOf(root, agent);
  const named = own.find((a) => s.input.includes(`\`${a}\``)) ?? own[0];
  const text = `${s.input}`.replace(/\s+/g, " ").trim();
  return MarketingTask.parse({ id, client: "eval-client", agent,
    artifact: named, step: "make", period: "2026-12-01-31d", version: 1,
    state: "running", builtFrom: [], createdAt: new Date().toISOString(),
    todo: `${text}`.slice(0, 1990) });
}

/** A document as plain text: keys and their words, strings unescaped. */
export function render(v: unknown, depth = 0): string {
  const pad = "  ".repeat(depth);
  if (Array.isArray(v)) {
    return v.map((x) => `${pad}- ${render(x, depth + 1).trimStart()}`)
      .join("\n");
  }
  if (v && typeof v === "object") {
    return Object.entries(v).map(([k, x]) => typeof x === "object" && x
      ? `${pad}${k}:\n${render(x, depth + 1)}` : `${pad}${k}: ${String(x)}`)
      .join("\n");
  }
  return `${pad}${String(v)}`;
}

function bodyOf(input: unknown): string {
  return render((input as { document?: unknown } | undefined)?.document);
}

/** The answer: the last accepted submitted document, else the last
 * thing the agent said. */
export function pickAnswer(actions: Action[], said: string[]):
  { answer: string; shape: Answered["shape"] } {
  const sub = actions.filter((a) => a.name === "artifact_submit"
    && a.accepted).at(-1);
  if (sub) return { answer: bodyOf(sub.input), shape: "document" };
  const last = said.at(-1);
  return last ? { answer: last, shape: "words" }
    : { answer: "", shape: "none" };
}

/** Runs the agent on the scenario; never throws. */
export async function answerScenario(a: { root: string; agent: string;
  session: ModelSession; model: string | undefined; limits: RunLimits;
  scenario: Scenario; id: string }): Promise<Answered> {
  const task = taskFor(a.root, a.agent, a.scenario, a.id);
  const actions: Action[] = [];
  const said: string[] = [];
  const events: RunEvent[] = [];
  const over: ModelSession = { run: (r) => a.session.run(a.model
    ? { ...r, model: a.model } : r) };
  // a scenario is no job: every service
  const runner = createRunner({ root: a.root, session: over, clock,
    services: serviceIds(a.root),
    limits: a.limits, ids: () => a.id,
    sink: { event: (e) => {
      events.push(e);
      if (e.kind === "message" && e.role === "assistant") said.push(e.text);
    } } });
  const r = await runner.run(task.client, { task,
    tools: recordingHost(actions) });
  const start = events.find((e) => e.kind === "start");
  const end = events.find((e) => e.kind === "end");
  const p = pickAnswer(actions, said);
  return { model: a.model ?? (start?.kind === "start" ? start.model : ""),
    state: r.ok ? r.run.state === "done" ? "done" : "failed" : "failed",
    reason: end?.kind === "end" ? end.reason : r.ok ? "" : r.message,
    turns: end?.kind === "end" ? end.turns : 0,
    seconds: end?.kind === "end" ? end.seconds : 0,
    costMicros: end?.kind === "end" ? end.costMicros : 0,
    ...p, actions, packFilesRead: end?.kind === "end"
      ? end.packFilesRead : [] };
}
