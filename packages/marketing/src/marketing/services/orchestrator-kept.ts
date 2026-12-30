// The starts still on file: a result kept on one is booked and settled,
// in whatever period it ran; a start with no result holds that step
// alone, with one row, and is never bought again by itself. The row's
// answer is a person's release: one more take.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type {
  MarketingRunStart, MarketingTask,
} from "@payroll/contract";
import {
  marketingBooked, marketingBookRun, marketingKeepRun,
  marketingRunInstant, marketingRunSubject, MARKETING_RUN_KEPT,
} from "./orchestrator-keep";
import type {
  MarketingOrchestratorDeps, MarketingOrchestratorPorts,
} from "./orchestrator";
import { marketingSetTask } from "./orchestrator-tasks";
import { marketingCloseTake, marketingTakeOver } from "./take-press";
import { marketingHeldAlarm, marketingHeldOver } from "./talks-held";
import {
  marketingKept, marketingKeptAll, marketingUnreadTell,
} from "./talks-read";

type Ports = MarketingOrchestratorPorts;
type Deps = MarketingOrchestratorDeps;

/** The row's words name the take, so each take has its own say. */
async function released(p: Ports, start: MarketingRunStart) {
  const row = await p.store.get(start.client, "alarm",
    `talk-held/${marketingRunSubject(start.id)}`);
  return row.ok && row.record.closedAt === undefined
    && row.record.answer !== undefined
    && row.record.answer.at > start.at;
}

/** A start with no result and no one left to bring it. */
async function lost(p: Ports, task: MarketingTask,
  start: MarketingRunStart) {
  const at = await marketingRunInstant(p);
  await marketingSetTask(p.store, task.client, task.id, "blocked",
    { reason: "no-progress", at,
      note: `${MARKETING_RUN_KEPT}started, no result` });
  const what = `the result of the last take of task ${task.id} was lost; `
    + `it may already have been paid (started at ${start.at})`;
  if (!await marketingHeldAlarm(p.store, task.client,
    marketingRunSubject(task.id), what,
    `${what}; a person's press on the team's queue buys ONE new take`, at,
    "run", HELD_TO, undefined, undefined, undefined, task.jobNumber)) {
    throw new Error(`nobody could be told that ${what}`);
  }
}

async function ended(p: Ports, start: MarketingRunStart, version: number,
  why: string) {
  await p.store.remove(start.client, "run-start", start.id, version);
  await marketingHeldOver(p.store, start.client,
    marketingRunSubject(start.id), why, await marketingRunInstant(p));
}

/** A start whose own record carries no result: the run may be on file
 * already, or the runner may still hold its answer. True where either
 * finished it. */
async function found(p: Ports, d: Deps, task: MarketingTask,
  start: MarketingRunStart, version: number): Promise<boolean> {
  const runs = await marketingKeptAll(p.store, task.client, "agent-run",
    (r) => r.task === task.id);
  // unread: counted, and nothing is said of the start until they answer
  if (runs.is === "unread") return true;
  const made = runs.records.length > start.before
    ? runs.records.map((r) => r.record)
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt)).at(-1)
    : undefined;
  if (made) {
    if (task.state !== "done") {
      await marketingBookRun(p, d, task, made);
    } else if (await marketingBooked(p, d, task, made)) {
      await ended(p, start, version, "the run is on the books");
    }
    return true;
  }
  const held = await p.runner.collect?.(task.client, task, start.at)
    .catch(() => undefined);
  if (held === undefined) return false;
  // still going: waited for
  if (!held.ok && held.code === "pending") return true;
  await marketingKeepRun(p, d, task, held);
  return true;
}

/** The released take: placed again, unless its month is over. */
async function again(p: Ports, task: MarketingTask,
  start: MarketingRunStart, version: number) {
  const at = await marketingRunInstant(p);
  // unread: the period is asked again on the next walk
  const over = await marketingTakeOver(p.store, task, at)
    .catch(() => undefined);
  if (over === undefined) return;
  if (over) {
    await marketingCloseTake(p.store, task.client, task.id, version,
      marketingRunSubject(task.id), at);
    return;
  }
  await ended(p, start, version, "one more take was allowed");
  await marketingSetTask(p.store, task.client, task.id, "queued");
}

/** Takes up every start on file; how many were finished. */
export async function marketingFinishKept(p: Ports, d: Deps,
  client: string): Promise<number> {
  const l = await marketingKeptAll(p.store, client, "run-start");
  if (l.is === "unread") {
    await marketingUnreadTell(p.store, client, await marketingRunInstant(p));
    return 0;
  }
  let n = 0;
  for (const { record: start, version } of l.records) {
    const got = await marketingKept(p.store, client, "task", start.id);
    if (got.is !== "found") continue;
    const task = got.record;
    if (start.run) {
      if (await marketingBookRun(p, d, task, start.run) !== "pending") {
        n += 1;
      }
    } else if (await released(p, start)) {
      await again(p, task, start, version);
    } else if (await found(p, d, task, start, version)) {
      n += 1;
    } else {
      await lost(p, task, start);
    }
  }
  // a list that keeps failing has its one row
  await marketingUnreadTell(p.store, client, await marketingRunInstant(p));
  return n;
}
