// A fact our checklist never asked for, found after payment (5dq): the
// team gets one row for each order and line, which holds no work. Only a
// legal must, without which nothing may be made, holds the step.
import type { MarketingTask } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore }
  from "../ports";
import { marketingAskRowKey } from "./asked-row";
import { marketingKeyedId } from "./common";
import type { MarketingToolEnv } from "./toolhost-types";

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];

/** A licence or a permit: the law asks for it before anything is made. */
export const marketingLegalMust = (field: string) =>
  /licen[cs]e|permit/i.test(field);

const NOTE = /^Gap noted for task ([^(]+) \(([^)]*)\): /;
const tasksOf = (row: MarketingTask) =>
  NOTE.exec(row.todo)?.[1]?.split(" ") ?? [];

/** The lines `task` was told our checklist missed. */
export async function gapsOf(tx: Tx, task: MarketingTask) {
  const l = await tx.list(task.client, "task", (t) =>
    t.artifact === "escalation" && tasksOf(t).includes(task.id));
  return l.ok ? marketingOk({ fields: l.records
    .map((r) => NOTE.exec(r.record.todo)![2]!) })
    : marketingRefuse("store-failed", l.message);
}

/** The one row of this order's missed line, naming each task that met
 * it; null where it could not be saved. */
export async function marketingGapRow(env: MarketingToolEnv, field: string,
  summary: string, now: string): Promise<string | null> {
  const { client, task } = env.run;
  const id = marketingKeyedId("gap", client, task.jobNumber ?? task.id,
    field.toLowerCase());
  const r = await env.ports.store.transaction(client, async (tx) => {
    const was = await tx.get(client, "task", id);
    if (was.ok) {
      const ids = tasksOf(was.record);
      if (ids.includes(task.id)) return marketingOk({});
      const todo = was.record.todo.replace(ids.join(" "),
        [...ids, task.id].join(" "));
      const w = await tx.replace(client, "task",
        { ...was.record, todo }, was.version);
      return w.ok ? marketingOk({})
        : marketingRefuse("store-failed", w.message);
    }
    const w = await tx.create(client, "task", { id, client,
      ...(task.jobNumber === undefined ? {} : { jobNumber: task.jobNumber }),
      agent: task.agent, artifact: "escalation", step: "start", version: 1,
      todo: `Gap noted for task ${task.id} (${field}): fault of our `
        + `checklist: ${field}. ${summary.trim()}`,
      key: marketingAskRowKey("gap", id), builtFrom: [],
      period: task.period, state: "waiting-for-person", createdAt: now });
    return w.ok || w.code === "exists" ? marketingOk({})
      : marketingRefuse("store-failed", w.message);
  });
  return r.ok ? id : null;
}
