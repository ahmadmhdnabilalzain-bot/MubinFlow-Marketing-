// The starts still on file: a result kept on one is booked and settled,
// in whatever period it ran; a start with no result holds that step
// alone, with one row, and is never bought again by itself. The row's
// answer is a person's release: one more take.
import type { MarketingTask } from "@payroll/contract";
import {
  marketingBookRun, marketingRunInstant, marketingRunSubject,
  MARKETING_RUN_KEPT,
} from "./orchestrator-keep";
import type {
  MarketingOrchestratorDeps, MarketingOrchestratorPorts,
} from "./orchestrator";
import { marketingSetTask } from "./orchestrator-tasks";
import { marketingHeldAlarm, marketingHeldOver } from "./talks-held";
import { marketingKept } from "./talks-read";

type Ports = MarketingOrchestratorPorts;
type Deps = MarketingOrchestratorDeps;

async function released(p: Ports, client: string, task: string) {
  const row = await p.store.get(client, "alarm",
    `talk-held/${marketingRunSubject(task)}`);
  return row.ok && row.record.answer !== undefined
    && row.record.closedAt === undefined;
}

/** A start with no result and no one left to bring it. */
async function lost(p: Ports, task: MarketingTask) {
  const at = await marketingRunInstant(p);
  await marketingSetTask(p.store, task.client, task.id, "blocked",
    { reason: "no-progress", at,
      note: `${MARKETING_RUN_KEPT}started, no result` });
  const what = `a paid run of task ${task.id} started and gave no result`;
  if (!await marketingHeldAlarm(p.store, task.client,
    marketingRunSubject(task.id), what,
    `${what}, is not bought again, and an answer allows one more take`, at,
    "run")) {
    throw new Error(`nobody could be told that ${what}`);
  }
}

/** Takes up every start on file; how many were finished. */
export async function marketingFinishKept(p: Ports, d: Deps,
  client: string): Promise<number> {
  const l = await p.store.list(client, "run-start");
  if (!l.ok) return 0;
  let n = 0;
  for (const { record: start, version } of l.records) {
    const got = await marketingKept(p.store, client, "task", start.id);
    if (got.is !== "found") continue;
    const task = got.record;
    if (start.run) {
      if (await marketingBookRun(p, d, task, start.run) !== "pending") {
        n += 1;
      }
    } else if (await released(p, client, task.id)) {
      await p.store.remove(client, "run-start", start.id, version);
      await marketingSetTask(p.store, client, task.id, "queued");
      await marketingHeldOver(p.store, client,
        marketingRunSubject(task.id), "one more take was allowed",
        await marketingRunInstant(p));
    } else if (task.state !== "running" || !p.runner.collect
      || await p.runner.collect(client, task).catch(() => undefined)
        === undefined) {
      // a runner that can still bring the answer is waited for
      await lost(p, task);
    }
  }
  return n;
}
