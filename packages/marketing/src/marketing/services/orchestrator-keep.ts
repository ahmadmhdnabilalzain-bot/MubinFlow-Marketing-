// What a run came to, kept. The run and its cost are written first,
// always, whatever cannot be read: what was paid for is on the books.
// Only then the task's state, which waits while the talks cannot be
// read; the kept run is finished when they answer, and nothing is bought
// a second time.
import type { MarketingAgentRun, MarketingTask } from "@payroll/contract";
import { marketingKeyedId } from "./common";
import type {
  MarketingOrchestratorDeps, MarketingOrchestratorPorts,
} from "./orchestrator";
import { marketingSetTask } from "./orchestrator-tasks";
import { marketingKept, marketingUnreadTell } from "./talks-read";
import {
  marketingTalksOwed, marketingTalkTask, marketingTalkTurns,
  marketingTellUnclosed, marketingUnclosedMark,
} from "./talks-unclosed";

type Ports = MarketingOrchestratorPorts;
type Deps = MarketingOrchestratorDeps;

/** A task held over a run that is on the books: its note names it. */
const KEPT = "run kept: ";
const NEVER = "1970-01-01T00:00:00.000Z";

const instant = async (p: Ports) => {
  const now = await p.clock.now();
  return now.ok ? now.instant : NEVER;
};

export async function marketingTellOnce(p: Ports, client: string,
  ref: string, key: string) {
  await p.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [ref],
    idempotencyKey: `${key}-${ref}` });
}

/** The record of a run that failed and said nothing of itself. */
async function failedRun(p: Ports, task: MarketingTask, why: string):
  Promise<MarketingAgentRun> {
  const at = await instant(p);
  const n = await p.store.list(task.client, "agent-run",
    (x) => x.task === task.id);
  return { id: marketingKeyedId("run", task.id,
    String(n.ok ? n.records.length : 0)), client: task.client,
  task: task.id, agent: task.agent, model: "none", state: "failed",
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
  actualCost: 0, startedAt: at, endedAt: at,
  errorData: why.replace(/[^\x20-\x7e]/g, "?") || "failed" };
}

async function book(p: Ports, d: Deps, task: MarketingTask,
  run: MarketingAgentRun) {
  const kept = await p.store.create(task.client, "agent-run", run);
  if (!kept.ok && kept.code !== "exists") {
    await marketingTellOnce(p, task.client, run.id, "run-not-kept");
  }
  if (run.actualCost <= 0) return;
  // the cost of a run is a cost entry linked to its task, agent and
  // document; one that cannot be kept is told to the operator
  const c = await d.meter.recordCost({ client: task.client,
    provider: "claude", cost: run.actualCost,
    source: { type: "run", id: run.id }, task: task.id, agent: task.agent,
    artifact: task.artifact, version: task.version });
  if (!c.ok) {
    await marketingTellOnce(p, task.client, run.id, "cost-not-kept");
  }
}

/** A task that asked a colleague stays blocked on the consult: its run
 * ending does not close it; the answer queues it again. */
async function waitsForColleague(p: Ports, client: string, id: string) {
  const t = await p.store.get(client, "task", id);
  return t.ok && t.record.state === "blocked"
    && t.record.blockedReason === "consult";
}

/** The talk is still this seat's to move: queued again, or, its turns
 * used up, held and told. */
async function askAgain(p: Ports, task: MarketingTask) {
  if (!(await marketingTalkTurns(p.store, task))?.spent) {
    await marketingSetTask(p.store, task.client, task.id, "queued");
    return;
  }
  await marketingSetTask(p.store, task.client, task.id, "blocked", {
    reason: "no-progress", note: "a talk is still open",
    at: await instant(p) });
  await marketingTellUnclosed(p, task.client, task.id);
}

/** The task's state after its run, by the talks it left owed; false
 * where they could not be read. */
async function settle(p: Ports, task: MarketingTask,
  run: MarketingAgentRun): Promise<boolean> {
  const client = task.client;
  const waits = await waitsForColleague(p, client, task.id);
  const talks = waits ? [] : await marketingTalksOwed(p.store, task);
  if (talks === null) return false;
  const owed = talks.map((c) => c.id);
  if (owed.length > 0) {
    // the mark counts the seat's turns with these talks
    const had = await p.store.get(client, "agent-run", run.id);
    if (had.ok) {
      await p.store.replace(client, "agent-run", { ...had.record,
        errorData: marketingUnclosedMark(owed, run.errorData) },
      had.version);
    }
  }
  const state = run.state === "done" ? "done" : "failed";
  if (owed.length > 0 && marketingTalkTask(task)) await askAgain(p, task);
  else if (!waits) await marketingSetTask(p.store, client, task.id, state);
  if (state === "failed") {
    await marketingTellOnce(p, client, task.id, "failed");
  }
  return true;
}

type Asked = { ok: true; run: MarketingAgentRun }
  | { ok: false; code?: string; message: string };

/** What a run came to, kept: the run, its cost, the task's state. A run
 * that is still going is left as it is. "pending": nothing more to say
 * of it yet. */
export async function marketingKeepRun(p: Ports, d: Deps,
  task: MarketingTask, r: Asked): Promise<string> {
  const client = task.client;
  if (!r.ok && r.code === "pending") return "pending";
  if (!r.ok && r.code === "not-started") {
    // never began: no run is kept, so no retry is used up
    await marketingSetTask(p.store, client, task.id, "queued");
    return "not-started";
  }
  const run = r.ok ? r.run : await failedRun(p, task, r.message);
  await book(p, d, task, run);
  if (await settle(p, task, run)) {
    return run.state === "done" ? "done" : "failed";
  }
  await marketingSetTask(p.store, client, task.id, "blocked",
    { reason: "no-progress", note: `${KEPT}${run.id}`,
      at: await instant(p) });
  await marketingUnreadTell(p.store, client, await instant(p));
  return "pending";
}

/** Whether a task is held over a kept run of its own. */
export const marketingRunKept = (t: MarketingTask) =>
  t.state === "blocked" && (t.blockedNote ?? "").startsWith(KEPT);

/** The kept runs whose talks answer now are finished; how many. */
export async function marketingFinishKept(p: Ports, client: string,
  period: string): Promise<number> {
  const l = await p.store.list(client, "task", (t) => marketingRunKept(t)
    && (t.period === period || t.artifact === "consult"));
  if (!l.ok) return 0;
  let n = 0;
  for (const { record: task } of l.records) {
    const run = await marketingKept(p.store, client, "agent-run",
      task.blockedNote!.slice(KEPT.length));
    if (run.is === "found" && await settle(p, task, run.record)) n += 1;
  }
  return n;
}
