// What a measured walk cost: every agent run's cost entry, joined to
// its task, summed by the calendar slot (the piece's key) and by
// document. A run that was refused or returned counts like any other.
import type { Pilot } from "../src/host";

type Sum = { runs: number; micros: number };
const add = (m: Map<string, Sum>, k: string, c: number) => {
  const s = m.get(k) ?? { runs: 0, micros: 0 };
  s.runs += 1; s.micros += c; m.set(k, s);
};
const obj = (m: Map<string, Sum>) => Object.fromEntries(
  [...m].sort(([a], [b]) => a.localeCompare(b)));

export async function report(p: Pilot, client: string, kind: string,
  count: number) {
  const st = p.ports.store;
  const costs = await st.list(client, "cost-entry",
    (e) => e.source.type === "run");
  const runs = await st.list(client, "agent-run");
  const tasks = await st.list(client, "task");
  if (!costs.ok || !runs.ok || !tasks.ok) throw new Error("not listed");
  const runOf = new Map(runs.records.map((r) => [r.record.id, r.record]));
  const taskOf = new Map(tasks.records.map((t) => [t.record.id,
    t.record]));
  const byKey = new Map<string, Sum>();
  const byDoc = new Map<string, Sum>();
  const byState = new Map<string, Sum>();
  let total = 0;
  for (const { record: e } of costs.records) {
    const task = taskOf.get(runOf.get(e.source.id ?? "")?.task ?? "");
    const key = task?.key ?? "(none)";
    add(byKey, key, e.cost);
    add(byDoc, `${task?.artifact ?? e.artifact ?? "?"}`, e.cost);
    add(byState, task?.state ?? "?", e.cost);
    total += e.cost;
  }
  return { kind, count, runs: costs.records.length, totalMicros: total,
    byKey: obj(byKey), byDocument: obj(byDoc), byTaskState: obj(byState) };
}
