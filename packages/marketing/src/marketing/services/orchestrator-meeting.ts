// The turn of the meetings in a walk: open the next round or the
// close of a meeting whose round before is in, then run the queued
// tasks of meetings (rounds, closes and the actions agreed). Meeting
// tasks count in the period's run bound like any other task.
import type { MarketingMeeting, MarketingTask } from "@payroll/contract";
import { marketingCeilingStops } from "./run-ceiling";
import { marketingKeyedId } from "./common";
import type { MarketingWalk } from "./orchestrator";
import {
  countRuns, marketingAll, marketingExecuteStep, marketingStepPaid,
  stepGate, type MarketingReady,
} from "./orchestrator-run";
import { marketingResumePaid } from "./pay-period";
import { marketingSetTask } from "./orchestrator-tasks";
import type { MarketingWalkEnv } from "./orchestrator-walk";
import { MARKETING_PARALLEL_DEFAULT, marketingParallelOf }
  from "./orchestrator-batch";
import { closeTask, makeTasks, roundIn, roundTask } from "./meeting-state";
import { marketingTalksTakeUp } from "./talks-take-up";
import { marketingKeptAll } from "./talks-read";

type Turn = "went" | "none" | "bound";

/** Opens what a meeting is waiting to open: round 2 when round 1 is
 * in, the chair's close when the last round is in. Idempotent. */
async function open(e: MarketingWalkEnv, m: MarketingMeeting,
  now: string): Promise<void> {
  const retries = e.options.retries ?? 1;
  await e.ports.store.transaction(m.client, async (tx) => {
    const fresh = await tx.get(m.client, "meeting", m.id);
    if (!fresh.ok || fresh.record.state !== "open") return { ok: true };
    const r = fresh.record;
    const made = async (round: 1 | 2) => roundIn(tx, r, round, retries);
    const tasks: MarketingTask[] = [];
    if (r.rounds === 2 && await made(1)) {
      tasks.push(...r.attendees.map((a) => roundTask(r, 2, a, now)));
    }
    if (await made(r.rounds)) tasks.push(closeTask(r, now));
    await makeTasks(tx, tasks);
    return { ok: true };
  });
}

/** The queued or failed tasks of meetings for a period. */
async function waiting(e: MarketingWalkEnv, client: string,
  period: string, w: MarketingWalk): Promise<MarketingTask[]> {
  const t = await marketingKeptAll(e.ports.store, client, "task", (x) =>
    x.period === period && x.artifact === "meeting-notes");
  if (t.is === "unread") return [];
  const retries = e.options.retries ?? 1;
  const out: MarketingTask[] = [];
  const gate = stepGate(e.ports, e.deps, "meeting-notes");
  for (const { record: x } of t.records) {
    if (gate && await marketingResumePaid(e.ports.store, client, x.id,
      period, gate)) {
      out.push({ ...x, state: "queued" });
      continue;
    }
    if (x.state === "queued") { out.push(x); continue; }
    if (x.state !== "failed") continue;
    const runs = await e.ports.store.list(client, "agent-run",
      (r) => r.task === x.id);
    if (runs.ok && runs.records.length <= retries) { out.push(x); continue; }
    const at = await e.ports.clock.now();
    await marketingSetTask(e.ports.store, client, x.id, "blocked",
      { reason: "failed-run", at: at.ok ? at.instant : x.createdAt });
    w.stopped.push({ task: x.id, why: "it was run and did not finish" });
  }
  return out;
}

const ready = (t: MarketingTask): MarketingReady => ({ task: t,
  paid: false, step: { kind: "start", artifact: "meeting-notes",
    version: 1, period: t.period, by: t.agent,
    ...(t.key === undefined ? {} : { key: t.key }) } });

async function tellBound(e: MarketingWalkEnv, client: string,
  period: string) {
  if (e.options.quietBound === true) return;
  await e.ports.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [marketingKeyedId("bound",
      client, period)], idempotencyKey: `bound-${client}-${period}` });
}

/** One turn for the meetings of a client and period: "went" if any
 * task ran, "bound" if the bound of runs stopped it, else "none". */
export async function marketingMeetingTurn(e: MarketingWalkEnv,
  client: string, period: string, w: MarketingWalk, batch: number):
  Promise<Turn> {
  const now = await e.ports.clock.now();
  const ms = await e.ports.store.list(client, "meeting", (m) =>
    m.period === period && m.state === "open");
  if (!now.ok || !ms.ok) return "none";
  for (const m of ms.records) await open(e, m.record, now.instant);
  if (await marketingTalksTakeUp(e.ports.store, client,
    now.instant) > 0) return "went";
  const todo = await waiting(e, client, period, w);
  const most = marketingParallelOf(e.options.parallel
    ?? MARKETING_PARALLEL_DEFAULT);
  const limit = e.options.maxRuns ?? 100;
  const batchOf: MarketingReady[] = [];
  let bound = false;
  for (const t of todo.slice(0, most)) {
    const counted = await countRuns(e.ports, client, period);
    // uncountable is not full: nothing runs, the unread row tells
    if (counted === "unread") break;
    const used = counted + batchOf.length;
    const ceiling = e.options.periodRuns;
    if (used >= limit || ceiling !== undefined
      && await marketingCeilingStops(e.ports.store, client, period, used,
        ceiling, t.artifact, now.instant)) { bound = true; break; }
    if (await marketingStepPaid(e.ports, e.deps, t, period, w,
      now.instant)) batchOf.push(ready(t));
  }
  if (bound) { w.boundReached = true; await tellBound(e, client, period); }
  await marketingAll(batchOf.map((r) => marketingExecuteStep(e.ports,
    e.deps, r, w, batch)));
  return batchOf.length > 0 && !bound ? "went" : bound ? "bound" : "none";
}
