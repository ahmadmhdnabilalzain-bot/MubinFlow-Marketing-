// After a kill, a step that was inside its run is held with one row and
// runs again only on a person's go-on (worker-service's kill.test).
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { expect } from "vitest";
import type { Pilot } from "../src/host";
import { CLIENT } from "./kit";

async function read(p: Pilot) {
  const t = await p.ports.store.list(CLIENT, "task");
  const r = await p.ports.store.list(CLIENT, "agent-run");
  const a = await p.ports.store.list(CLIENT, "alarm", (x) =>
    x.subject.startsWith("run ") && !x.closedAt);
  if (!t.ok || !r.ok || !a.ok) throw new Error("the store cannot be read");
  const done = new Map<string, number>();
  for (const { record } of r.records) {
    if (record.state !== "done") continue;
    done.set(record.task, (done.get(record.task) ?? 0) + 1);
  }
  return { tasks: t.records.map((x) => x.record), done,
    rows: a.records.map((x) => x.record.subject) };
}

/** The ids of the tasks inside a run when the process died. */
export async function running(p: Pilot) {
  return (await read(p)).tasks.filter((t) => t.state === "running")
    .map((t) => t.id);
}

/** Checks one row for each step left undone, then answers every row. */
export async function answerHeld(p: Pilot, cut: string[]) {
  const s = await read(p);
  const undone = s.tasks.filter((t) => cut.includes(t.id)
    && t.state !== "done").map((t) => t.id);
  expect(undone.length).toBeGreaterThan(0);
  expect(s.rows.map((x) => x.slice("run ".length)).sort())
    .toEqual([...undone].sort());
  // nothing was bought for a held step by itself
  expect(undone.filter((id) => s.done.has(id))).toEqual([]);
  // dated when it is said: an answer dated before its row answers nothing
  const now = new Date().toISOString();
  for (const row of s.rows) {
    await marketingAnswerAlarm(p.ports.store, CLIENT, "talk-held", row,
      now, "account-manager",
      { kind: "action", words: "Run it again.", goOn: true });
  }
  return undone;
}

/** No row is left, each held step ran once and no step ran twice. */
export async function ranOnce(p: Pilot, held: string[]) {
  const s = await read(p);
  expect(s.rows).toEqual([]);
  expect(held.map((id) => s.done.get(id))).toEqual(held.map(() => 1));
  expect([...s.done].filter(([, n]) => n > 1)).toEqual([]);
}
