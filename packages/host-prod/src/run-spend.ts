// The money a run has spent, stored at each turn, so a run that is cut
// off by a crash has still been counted.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { RunSink, RunUsage } from "@payroll/marketing-runner";
import { pgRecords } from "./kv";

export type RunSpend = { client: string; task: string; began: string;
  at: string; turns: number; usage: RunUsage; costMicros: number };

/** The host's sink: keeps the running total of each attempt. */
export function runSpendSink(db: SqlRunner, now: () => string): RunSink {
  const records = pgRecords(db, now);
  return { event: async (e) => {
    if (e.kind !== "turn") return;
    const { kind: _kind, ...spent } = e;
    await records.put("run-spend", `${e.client}/${e.task}/${e.began}`,
      spent satisfies RunSpend);
  } };
}
