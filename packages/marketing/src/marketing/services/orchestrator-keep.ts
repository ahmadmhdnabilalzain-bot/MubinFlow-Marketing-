// A paid run, on the books. Its start is on file before it leaves; its
// result is kept on that start first, then as the run and its cost,
// whatever cannot be read; the start goes only when all of that is
// done. What was paid for is booked once, by the run's id, and is never
// bought a second time.
import type { MarketingAgentRun, MarketingTask } from "@payroll/contract";
import { marketingNoTry } from "./chat-silence";
import {
  marketingSeatHeard, marketingSeatUnheard,
} from "./orchestrator-unheard";
import { marketingKeyedId } from "./common";
import type {
  MarketingOrchestratorDeps, MarketingOrchestratorPorts,
} from "./orchestrator";
import { marketingSetTask } from "./orchestrator-tasks";
import {
  marketingFailuresOf, marketingOpening, marketingOpeningOver,
} from "./orchestrator-opening";
import { marketingAskAgain, marketingCloseRun } from "./talks-confirm-wait";
import {
  marketingHeldOver, marketingTalkHeldAlarm, marketingTalkHeldSubject,
} from "./talks-held";
import {
  marketingKept, marketingKeptAll, marketingUnreadTell,
} from "./talks-read";
import {
  marketingTalksOwed, marketingTalkTask, marketingUnclosedMark,
} from "./talks-unclosed";
import { marketingTalkHangUp } from "./talk-dial";

type Ports = MarketingOrchestratorPorts;
type Deps = MarketingOrchestratorDeps;

/** A task held over a run that is not yet all on the books. */
export const MARKETING_RUN_KEPT = "run kept: ";
export const marketingRunSubject = (task: string) => `run ${task}`;
/** A lost take's row: its answer spends again, so a person gives it. */
export const marketingRunRow = (subject: string) =>
  subject.startsWith(marketingRunSubject(""));

/** A take whose result never reached the file: its row names the run and
 * nothing else. Only a person answers it, since a yes may buy twice. */
export const marketingTakeRow = (subject: string) =>
  marketingRunRow(subject) && !subject.includes("/")
  && subject.split(" ").length === 2;

/** A row no agent is asked about: a yes on it may buy twice. */
export const marketingPersonRow = (subject: string) =>
  marketingTakeRow(subject) || subject.includes(" paid:");

export const marketingRunInstant = async (p: Ports) => {
  const now = await p.clock.now();
  return now.ok ? now.instant : "1970-01-01T00:00:00.000Z";
};

/** `opening`: what tells this hit of the matter from the one before it
 * (a run, a count, an instant): told once each. */
export async function marketingTellOnce(p: Ports, client: string,
  ref: string, key: string, opening: string) {
  await p.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [ref],
    idempotencyKey: marketingKeyedId("tell", client, key, ref, opening) });
}

const UNKEPT = "Not kept", UNPAID = "Not paid";

/** The one place for a talk whose run or start the store would not take:
 * one row on it, filed at every failed keep until a write takes it, and
 * closed by the first run that is kept. */
async function talkKept(p: Ports, task: MarketingTask, kept: boolean,
  unpaid?: string) {
  if (!marketingTalkTask(task) || !task.key) return;
  // unread: counted, and told by the walk's own row
  const t = await marketingKept(p.store, task.client, "consult", task.key);
  if (t.is !== "found") return;
  const at = await marketingRunInstant(p);
  const subject = marketingTalkHeldSubject(t.record);
  const row = await p.store.get(task.client, "alarm",
    `talk-held/${subject}`);
  const ours = row.ok && [UNKEPT, UNPAID].some((x) =>
    row.record.figures.startsWith(x));
  if (!kept) {
    // another rule's open row already tells of this hold: it is that
    // rule's to word and to close
    if (row.ok && !ours && !row.record.closedAt && !row.record.answer) {
      return;
    }
    await marketingTalkHeldAlarm(p.store, task.client, t.record,
      unpaid ? `${UNPAID}: talk ${t.record.id} waits, ${unpaid}`
        : `${UNKEPT}: the run on talk ${t.record.id} could not be written; `
          + "it is tried again", at, undefined, "talk-open");
    return;
  }
  if (ours) {
    await marketingHeldOver(p.store, task.client, subject,
      "the run is kept", at);
  }
}

/** A talk held because its work is not paid: its one row. */
export const marketingTalkUnpaid = (p: Ports, task: MarketingTask,
  why: string) => talkKept(p, task, false, why);

/** Writes the start of a paid run; false where one already stands or it
 * cannot be written: then nothing is bought. */
export async function marketingRunStarted(p: Ports,
  task: MarketingTask): Promise<boolean> {
  const had = await marketingKeptAll(p.store, task.client, "agent-run",
    (x) => x.task === task.id);
  if (had.is === "unread") return false;
  const w = await p.store.create(task.client, "run-start", {
    client: task.client, id: task.id, before: had.records.length,
    at: await marketingRunInstant(p) });
  if (!w.ok && w.code !== "exists") {
    await marketingTellOnce(p, task.client, task.id, "start-not-kept",
      String(had.records.length));
    await talkKept(p, task, false);
  }
  return w.ok;
}

/** The record of a run that failed and said nothing of itself. */
async function failedRun(p: Ports, task: MarketingTask, why: string):
  Promise<MarketingAgentRun> {
  const at = await marketingRunInstant(p);
  const n = await p.store.list(task.client, "agent-run",
    (x) => x.task === task.id);
  return { id: marketingKeyedId("run", task.id,
    String(n.ok ? n.records.length : 0)), client: task.client,
  task: task.id, agent: task.agent, model: "none", state: "failed",
  ...(task.noOrder ? { noOrder: true as const } : {}),
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
  actualCost: 0, startedAt: at, endedAt: at,
  errorData: why.replace(/[^\x20-\x7e]/g, "?") || "failed" };
}

/** Whether the record on file under this run's id is this run. */
async function onFile(p: Ports, run: MarketingAgentRun) {
  const got = await p.store.get(run.client, "agent-run", run.id);
  return got.ok && got.record.task === run.task
    && got.record.startedAt === run.startedAt
    && got.record.actualCost === run.actualCost;
}

/** The run and its cost; false where either is not yet on the books. */
export async function marketingBooked(p: Ports, d: Deps,
  task: MarketingTask, run: MarketingAgentRun): Promise<boolean> {
  const kept = await p.store.create(task.client, "agent-run", run);
  if (!kept.ok
    && !(kept.code === "exists" && await onFile(p, run))) {
    await marketingTellOnce(p, task.client, run.id, "run-not-kept", "");
    await talkKept(p, task, false);
    return false;
  }
  await talkKept(p, task, true);
  if (run.actualCost <= 0) return true;
  // the cost of a run is a cost entry linked to its task, agent and
  // document, made once for the run's id
  const c = await d.meter.recordCost({ client: task.client,
    provider: "claude", cost: run.actualCost,
    source: { type: "run", id: run.id }, task: task.id, agent: task.agent,
    artifact: task.artifact, version: task.version });
  if (!c.ok) {
    await marketingTellOnce(p, task.client, run.id, "cost-not-kept", "");
  }
  return c.ok;
}

/** A task that asked a colleague stays blocked on the consult: its run
 * ending does not close it; the answer queues it again. */
async function waitsForColleague(p: Ports, client: string, id: string) {
  const t = await p.store.get(client, "task", id);
  return t.ok && t.record.state === "blocked"
    && t.record.blockedReason === "consult";
}

/** The task's state after its run, by the talks it left owed; false
 * where they could not be read. */
async function settle(p: Ports, task: MarketingTask,
  run: MarketingAgentRun): Promise<boolean> {
  const client = task.client;
  const waits = await waitsForColleague(p, client, task.id);
  const talks = waits ? [] : await marketingTalksOwed(p.store, task);
  if (talks === null) return false;
  if (talks.length > 0) {
    // the mark counts the seat's turns with these talks
    const had = await p.store.get(client, "agent-run", run.id);
    if (!had.ok) return false;
    const w = await p.store.replace(client, "agent-run", { ...had.record,
      errorData: marketingUnclosedMark(talks, run.errorData) },
    had.version);
    if (!w.ok) return false;
  }
  const state = run.state === "done" ? "done" : "failed";
  if (talks.length > 0 && marketingTalkTask(task)) {
    await marketingAskAgain(p, task);
  } else if (run.model === "none") {
    await marketingSetTask(p.store, client, task.id, "failed");
  } else if (!waits) {
    try {
      await marketingCloseRun(p, task, state, talks.length > 0);
    } catch (x) {
      if (!String(x).includes("could not be read")) throw x;
      return false;
    }
  }
  const failures = marketingFailuresOf(task.id);
  if (state === "failed") {
    await marketingTellOnce(p, client, task.id, "failed",
      await marketingOpening(p.store, client, failures, run.id,
        run.endedAt ?? run.startedAt));
  } else {
    await marketingOpeningOver(p.store, client, failures);
  }
  return true;
}

/** Books a run that has its result, sets its task and ends its start;
 * the state it ended in, or "pending" where something is still owed. */
export async function marketingBookRun(p: Ports, d: Deps,
  task: MarketingTask, run: MarketingAgentRun): Promise<string> {
  const client = task.client;
  if (await marketingBooked(p, d, task, run)
    && await settle(p, task, run)) {
    const start = await marketingKept(p.store, client, "run-start", task.id);
    if (start.is === "found") {
      await p.store.remove(client, "run-start", task.id, start.version);
    }
    await marketingHeldOver(p.store, client, marketingRunSubject(task.id),
      "the run is on the books", await marketingRunInstant(p));
    return run.state === "done" ? "done" : "failed";
  }
  await marketingSetTask(p.store, client, task.id, "blocked",
    { reason: "no-progress", note: `${MARKETING_RUN_KEPT}${run.id}`,
      at: await marketingRunInstant(p) });
  await marketingUnreadTell(p.store, client, await marketingRunInstant(p));
  return "pending";
}

type Asked = { ok: true; run: MarketingAgentRun }
  | { ok: false; code?: string; message: string };

/** What a run came to, kept. A run that is still going is left as it
 * is, its start on file. */
export async function marketingKeepRun(p: Ports, d: Deps,
  task: MarketingTask, r: Asked): Promise<string> {
  const state = await keepRun(p, d, task, r);
  if (state !== "pending" && marketingTalkTask(task)) {
    // a call left open: silent only where the run ended done
    const l = await p.store.list(task.client, "consult", (c) =>
      c.askerTask === task.id || c.consultTask === task.id);
    if (l.ok) {
      await marketingTalkHangUp(p.store, task.client,
        l.records.map((x) => x.record.id), task.agent,
        state === "done" ? "silent" : "failed", await marketingRunInstant(p),
        r.ok ? r.run.saidData : undefined);
    }
  }
  return state;
}
async function keepRun(p: Ports, d: Deps, task: MarketingTask, r: Asked):
  Promise<string> {
  const client = task.client;
  if (!r.ok && r.code === "pending") return "pending";
  const start = await marketingKept(p.store, client, "run-start", task.id);
  // the guarded runner keeps what was thrown as the refusal's cause
  const cause = r.ok ? undefined : (r as { cause?: unknown }).cause;
  if (!r.ok && (marketingNoTry(r) || marketingNoTry(cause))) {
    // no run was had: none is kept, so no retry is used up
    if (start.is === "found") {
      await p.store.remove(client, "run-start", task.id, start.version);
    }
    const at = await marketingRunInstant(p);
    if (!await marketingSeatUnheard(p, task, cause ?? r, at)) {
      await marketingSetTask(p.store, client, task.id, "queued");
      console.error(`task ${task.id}: the unheard seat was not noted`);
    }
    return "not-started";
  }
  if (r.ok && task.silences) {
    await marketingSeatHeard(p, task, await marketingRunInstant(p));
  }
  if (!r.ok && r.code === "not-started") {
    // never began: no run is kept, so no retry is used up
    if (start.is === "found") {
      await p.store.remove(client, "run-start", task.id, start.version);
    }
    await marketingSetTask(p.store, client, task.id, "queued");
    return "not-started";
  }
  const run = r.ok
    ? { ...r.run, ...(task.noOrder ? { noOrder: true as const } : {}) }
    : await failedRun(p, task, r.message);
  // first the result on the start: it outlives a write that fails next
  if (start.is === "found") {
    await p.store.replace(client, "run-start",
      { ...start.record, run }, start.version);
  }
  return marketingBookRun(p, d, task, run);
}
